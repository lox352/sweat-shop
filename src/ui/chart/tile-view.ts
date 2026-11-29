import type { ChartScene } from "./chart-scene";
import {
  type ChartColours,
  type ChartOverlay,
  type PaintState,
  gutter,
  markerRowsChanging,
  numberInset,
  numberSize,
  paintRegion,
  roundNumbers,
} from "./chart-painter";
import { scrollAcross, scrollsFromRight } from "./scroll-corner";
import type { ColumnMap, RowMap } from "./column-window";
import type { Palette } from "../../reading/palette";
import { farOff as glideFarOff, glideTime, hermite, least as glideLeast } from "./glide";
import { onScrollModes, scrollModes, showScrollPanel } from "./scroll-modes";
import { type Places, columnPlaces, rowPlaces } from "./line-places";
import { type Along, type Box, type Place, PlaceChart, type Span, boxFor, coordOf, dragged, placeFor, placeUnder } from "./place";
export { type Places, columnPlaces } from "./line-places";

/**
 * The chart on canvases, a tile at a time, inside the box it scrolls in.
 *
 * The box scrolls as any box does, so a fling is the browser's and costs
 * nothing here. What this keeps up is the tiles: one canvas for each square
 * of the chart in view or about to be, painted once and kept until something
 * it shows changes. A stitch worked repaints the tiles across its row and no
 * others, and a zoom or a change of wool repaints what is on screen - a few
 * milliseconds, where the chart as one drawing redrew all of itself.
 *
 * It also decides where each column and row goes. Asked to close up, it
 * shows only the lines the box needs where it is - see place - and when
 * those change, lays them out again, easing them to their new places rather
 * than jumping.
 *
 * A chart closed up is a different width at different heights, so a scroll
 * alone cannot say where the box is on it. Where the box is, is kept as a
 * place: the point of the chart opened out that stands under the middle of
 * the box (see place). The box scrolls as any box does, and its scroll moves
 * the place, a pixel for a pixel along the lines as they show (see
 * settlePlace); what the box shows is worked out from the place alone, so a
 * scroll back the way it came ends where it began; and lines open and close
 * about the place, which stays where it is.
 *
 * Nothing here writes the box's scroll while it is moving: a phone ignores
 * a scroll set mid-fling, or stops the fling for it. So the sheet keeps its
 * size while the box moves, and the tiles sit on a layer that is put, across
 * it, wherever the place has the chart under the box (see slideFor): as
 * lines open and close the scroll and the place come apart, and the layer
 * makes up the difference. Once the box has come to rest, the sheet takes
 * the chart's size, the layer goes back to its corner and the box is
 * scrolled to match, in the same frame, so nothing on screen moves, and
 * every edge is in reach (see fitSheet).
 *
 * Nothing is held still but the place - except a stitch on its way into the
 * box, which glides straight to where it goes whatever opens on the way (see
 * glideTo), and the stitch being worked while the box changes size round it
 * (see keepStill).
 */

/** A tile's side, in CSS pixels. */
export const tileSize = 256;
/** How far past the box tiles are kept painted, for the next moment's scrolling. */
const ahead = 128;
/**
 * And on the side the box is going, as far as it goes in this many
 * milliseconds, up to `furthest`: flung, an iPhone scrolled the box 100
 * points a frame, two frames and more before the page painted for it, and
 * the chart's leading edge came in blank, painted a frame later.
 */
const lead = 80;
const furthest = 384;
/** The most canvases kept beyond those in view: at three device pixels to one, about two megabytes each. */
const most = 24;
/**
 * How long lines take to ease to their new places, in milliseconds: from
 * where each is and as fast as it is going - a line sent on again while on
 * its way, as one opening after another comes into view while the box
 * scrolls, goes on as fast as it was going rather than stopping for a frame
 * and setting off afresh - to its place, coming to rest there.
 */
const easing = 150;
/** A frame's length: an easing is begun a frame back, so a line set off moves in the frame it is set off in. */
const frameTime = 1000 / 60;
/** How long after the box last moved it counts as at rest. */
const settling = 150;
/**
 * Painting slower than this a frame, lines are moved at once rather than
 * eased: two frames' worth, so only a phone that can't ease them at all
 * moves them at once. Set much lower, one slow frame on a quick laptop was
 * enough to have the next lines to open jump there, now and then.
 */
const budget = 32;
/** And no more than this a frame on tiles out of view, to have them ready. */
const spare = 6;

export interface TileContent {
  scene: ChartScene;
  cell: number;
  palette: Palette;
  yarnLabels?: Record<string, string>;
  progress: number;
  hatch: [number, number][];
  onHold: Set<number>[];
  overlay?: ChartOverlay;
  colours: ChartColours;
  /** How far left of the chart's own left edge there is room to draw: a join's arrow reaches into it. */
  margin: number;
  /** Close up the rows and columns the box has no need of where it is: see place. */
  collapse?: boolean;
  /** The stitch to be worked next: outlined, and kept where it is while the box changes size round it (see keepStill). */
  follow?: number;
  /**
   * Or, where the chart is looked around and not knitted, the stitch to be
   * worked next only outlined: where the knitting has got to, said on the
   * chart, but nothing kept still for it and nothing scrolled to it.
   */
  mark?: number;
  /** The stitch to put on hold next, where that is what is to be done: marked by its bracket, painted in another colour, and nothing outlined. See PaintState.holding. */
  holding?: number;
}

interface Tile {
  key: string;
  tx: number;
  x: number;
  y: number;
  canvas: HTMLCanvasElement;
  /** What it shows: stale once the content moves on. */
  painted: number;
  /** Painted only in part, while lines eased: that part, from the chart's own top left, and the rest stale. */
  part?: Rect;
  /** Painted as the chart is, and stale only for lines having moved since: to paint again, as a frame of easing does. */
  again?: boolean;
  used: number;
  /** Put in its place on the layer: only once first painted, see paint. */
  placed: boolean;
}

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** How far past the box tiles are painted while lines ease, but on the side it is going: see paintTiles. */
const easingMargin = 64;
/** How long, in milliseconds, the box is taken to be going the way it last went: see paintTiles. */
const headingFor = 250;

/** A length in whole pixels, as the sheet is sized (see TileView.size). */
const whole = (length: number) => Math.ceil(length - 1e-6);

const covers = (a: Rect, b: Rect) => a.x0 <= b.x0 && a.y0 <= b.y0 && a.x1 >= b.x1 && a.y1 >= b.y1;


/**
 * The line a point `at` along an axis is in, by `places`, and how far into
 * it at the new `cell`, `ratio` times the old. Lines run from line `lines + 1`
 * at the sheet's edge, nought, to line 0 at the chart's far edge; a point
 * past either edge is held by that edge.
 */
const lineAt = (places: Places, lines: number, at: number, cell: number, ratio: number) => {
  const { start, size } = places;
  if (at >= start[0]) return { line: 0, offset: (at - start[0]) * ratio };
  if (at < start[lines + 1]) return { line: lines + 1, offset: (at - start[lines + 1]) * ratio };
  // The furthest line showing that begins before the point.
  let found = -1;
  for (let line = 1; line <= lines; line++) {
    if (size[line] > 0 && start[line] <= at && (found < 0 || start[line] > start[found])) found = line;
  }
  if (found < 0) return { line: lines + 1, offset: 0 };
  return { line: found, offset: (Math.min(at - start[found], size[found]) / size[found]) * cell };
};

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A scroll timeline, which the DOM's types here have yet to name. */
type Timeline = AnimationTimeline;
type TimelineMaker = new (options: { source: Element; axis: "x" | "y" }) => Timeline;
/** What a slide's keyframes were made for: the lines, the box, and the stretch of scroll sampled - and whether lines were easing, which move on. */
interface Made {
  key: string;
  from: number;
  to: number;
  easing: boolean;
}

/**
 * The browser's scroll timelines, where it has them and they are not turned
 * off - by `window.__noSlider`, for the stutter lab to measure the chart
 * without them, or `slider=off` in the address, to try it so on a phone:
 * see slideWithScroll.
 */
const scrollTimelines = (): TimelineMaker | undefined => {
  if (typeof window === "undefined") return undefined;
  const found = window as unknown as { ScrollTimeline?: TimelineMaker; __noSlider?: boolean };
  if (found.__noSlider || /[?&]slider=off\b/.test(window.location.href)) return undefined;
  return found.ScrollTimeline;
};

/** Each layout of lines a number of its own, to tell whether a slide's keyframes were made for it: see slideWithScroll. */
const placesIds = new WeakMap<Places, number>();
let placesCount = 0;

/** Nought for what the sums of a slide come to by way of rounding: far less than a pixel. */
const clean = (shift: number) => (Math.abs(shift) < 1e-6 ? 0 : shift);

/**
 * One way across the chart, the columns or the rows: where its lines are
 * drawn now, where they are going, and how far the layer is moved along it
 * for the box to show the chart from where its place says (see `slide`).
 */
class Axis {
  places: Places;
  /** Where the lines are going, and where the layer will be when they get there. */
  target: Places;
  shift = 0;
  targetShift = 0;
  /** Where the layer goes, with lines laid out so: nowhere but the sheet's corner until told. */
  slide: (places: Places) => number = () => 0;
  /** While easing: when it began, and where the lines were then, and how fast they were going. */
  private ease?: { start: number; from: Places; speed: Places };
  /** How fast each line was going at the last frame, in pixels a millisecond: nothing at rest. */
  private speed?: Places;

  constructor(places: Places) {
    this.places = this.target = places;
  }

  /** Laid out afresh, at once. */
  reset(places: Places) {
    this.places = this.target = places;
    this.ease = undefined;
    this.speed = undefined;
    this.follow();
  }

  /** The layer put where the place and the box's scroll put it, as they are. */
  follow() {
    this.shift = clean(this.slide(this.places));
    this.targetShift = clean(this.slide(this.target));
  }

  /** Where a line is drawn now, from the sheet's edge. */
  at(line: number) {
    return this.shift + this.places.start[line];
  }

  /** Send the lines to `to`. */
  send(to: Places) {
    this.target = to;
    this.targetShift = clean(this.slide(to));
  }

  /**
   * Set off for the target: eased over the next frames from where the lines
   * are now, as fast as they are going, or there at once.
   */
  go(time: number, now: boolean) {
    if (now) {
      this.places = this.target;
      this.ease = undefined;
      this.speed = undefined;
    } else {
      const lines = this.places.start.length;
      this.ease = {
        start: time - frameTime,
        from: { start: this.places.start.slice(), size: this.places.size.slice() },
        speed: this.speed ?? { start: new Float64Array(lines), size: new Float64Array(lines) },
      };
    }
    this.follow();
  }

  get moving() {
    return this.ease !== undefined;
  }

  /**
   * A frame of the easing, or its end at once when `finish`: each line on a
   * cubic from where it was and how fast it was going when the easing began
   * to its place, at rest.
   */
  step(time: number, finish: boolean) {
    const ease = this.ease!;
    const s = finish ? 1 : Math.min(1, (time - ease.start) / easing);
    if (s >= 1) {
      this.places = this.target;
      this.ease = undefined;
      this.speed = undefined;
      this.follow();
      return;
    }
    // Hermite's: where it was, how fast it was going, and where it comes to rest.
    const s2 = s * s;
    const s3 = s2 * s;
    const [from, by, to] = [2 * s3 - 3 * s2 + 1, (s3 - 2 * s2 + s) * easing, -2 * s3 + 3 * s2];
    // And how fast it is going, a millisecond.
    const [fromNow, byNow, toNow] = [(6 * s2 - 6 * s) / easing, 3 * s2 - 4 * s + 1, (6 * s - 6 * s2) / easing];
    const lines = ease.from.start.length;
    const places = { start: new Float64Array(lines), size: new Float64Array(lines) };
    const speed = { start: new Float64Array(lines), size: new Float64Array(lines) };
    for (const key of ["start", "size"] as const) {
      const [a, v, b] = [ease.from[key], ease.speed[key], this.target[key]];
      const [p, q] = [places[key], speed[key]];
      for (let line = 0; line < lines; line++) {
        p[line] = from * a[line] + by * v[line] + to * b[line];
        q[line] = fromNow * a[line] + byNow * v[line] + toNow * b[line];
      }
    }
    this.places = places;
    this.speed = speed;
    this.follow();
  }
}

/**
 * Where the box is on the chart (see place): the chart as places on it are
 * worked out, the place under the box, and what the box was when the place
 * was last brought up to date with it. See TileView's placed.
 */
interface Placed {
  chart: PlaceChart;
  scene: ChartScene;
  at: Place;
  scroll?: { left: number; top: number };
  box?: Box;
  slack?: { x: number; y: number };
}

/**
 * What the scroll harness (e2e/scroll) reads of a view, each frame: see
 * TileView.probe. A page opts in by setting `window.__chartViews` to an
 * array before it loads; then every view puts itself in it while it lives.
 */
export interface ViewProbe {
  /** The box's scroll and size, and the sheet's place and size in it. */
  scroll: { left: number; top: number; width: number; height: number; clientWidth: number; clientHeight: number };
  sheet: { left: number; top: number; width: number; height: number };
  /** How far the layer is moved across the sheet, now and once the lines arrive. */
  shift: { x: number; y: number; targetX: number; targetY: number };
  moving: { columns: boolean; rows: boolean };
  touching: boolean;
  /** The stitch to be worked next, outlined. */
  follow?: number;
  columnsShowing: number;
  rowsShowing: number;
  cell: number;
  /** The chart's width and height as drawn now, and as the sheet was last sized for. */
  chart: { width: number; height: number };
  /** The tiles in the box not yet painted as the chart is now, as a share of its area; and in it and a little round it. */
  unpainted: number;
  unpaintedNear: number;
  /** What a frame's painting has cost of late, in milliseconds. */
  cost: number;
  /** How many tiles have been painted since the view was made, and how long that took in all, in milliseconds. */
  paints: number;
  paintTime: number;
  /** The place under the box: see place. */
  place?: Place;
}

type Registry = { __chartViews?: TileView[] };
const registry = (): TileView[] | undefined =>
  typeof window === "undefined" ? undefined : (window as unknown as Registry).__chartViews;

export class TileView {
  private tiles = new Map<string, Tile>();
  private spare: HTMLCanvasElement[] = [];
  private content?: TileContent;
  /**
   * How many times it has been given something to show: for the scroll
   * harness, which reads it as a frame is drawn and again as it samples the
   * frame, to tell a frame sampled after the chart was changed under it.
   */
  shows = 0;
  private version = 0;
  private frame = 0;
  private clock = 0;
  private ratio = 1;

  /** The layer the tiles and the next stitch's outline are on, moved across the sheet by the axes' shifts. */
  private readonly layer: HTMLDivElement;
  /**
   * The tiles in view and painted ahead of it, on a layer of their own that
   * Safari keeps the pictures of: see `.chart-tiles-keep`. The rest - tiles
   * kept for scrolling back - are on the layer itself.
   */
  private readonly hot: HTMLDivElement;
  /** Whether the tiles near the box are kept ready for Safari, as set now: see scroll-modes. */
  private get keepingTiles() {
    return scrollModes.keep;
  }
  private readonly offModes: () => void;
  private readonly next: HTMLDivElement;
  private columns = new Axis({ start: new Float64Array(0), size: new Float64Array(0) });
  private rows = new Axis({ start: new Float64Array(0), size: new Float64Array(0) });
  /** The columns and the rows that show, as the box's place has them: see settlePlace. */
  private columnMap?: ColumnMap;
  private rowMap?: RowMap;
  /** Where the lines were before the cell size last changed, and at what size, to zoom about. */
  private before?: { columns: Places; rows: Places; x: number; y: number; cell: number };
  /** The stitch being worked as the knitting closed, to keep where it is as the box changes size for that: see show, and keepStill. */
  private stillFor?: number;
  /** A stitch kept where it is in the box while lines ease, and where that is, from the corner the box is scrolled from: see keepStill. */
  private pin?: { id: number; x: number; y: number };
  private touching = false;
  private movedAt = 0;
  /** What painting the tiles in view costs a frame while lines move, smoothed; easing stops while it is over budget. */
  private cost = 0;
  /** Where the box showed the chart when the tiles were last painted, and which way it was last seen going, and when. */
  private lastView = { x: 0, y: 0 };
  private heading = { x: 0, y: 0, at: { x: 0, y: 0 }, speed: { x: 0, y: 0 }, time: 0 };
  /** How many tiles have been painted, and how long that took: for the scroll harness. */
  private paints = 0;
  private paintTime = 0;
  /**
   * The box gliding a stitch into place (see glideTo): the stitch, where in
   * the box it goes, and, each way, how fast it is going, in pixels of the
   * screen a millisecond; when it set off, how long it takes, and its last
   * frame.
   */
  private glide?: {
    id: number;
    inBox: { x: number; y: number };
    speed: { x: number; y: number };
    /** Each way, once the stitch is in the box that way: where in the box it is, gliding to its place (see glideFrame). */
    anchor: { x?: number; y?: number };
    start: number;
    time: number;
    last: number;
    frame: number;
    /** Setting off from afar: how many frames on it is put a box short of there (see glideTo). */
    wait: number;
    /** How far the place has been dragged that the box's scroll has yet to take (see glideFrame). */
    owed: { x: number; y: number };
  };
  /**
   * Where the box is on the chart (see place): the chart as places on it
   * are worked out; the place under the box; and the box's scroll and its
   * spans when the place was last brought up to date with them - no scroll
   * while the box has been put somewhere at once, and its scroll is to be
   * taken as it is found rather than as a drag from where it was. And the
   * slack: what of a pixel, each way, the scroll stood off from where the
   * place puts the box when it last came to rest (see takeSlack).
   */
  private placed?: Placed;

  private hud?: Hud;
  /** How far past the box tiles were last painted, each side: see paintTiles. */
  private past = { x0: 0, x1: 0, y0: 0, y1: 0 };
  /** Lines moved while the chart was being drawn, which is told of on the next frame instead. */
  private toTell = false;
  /** How many columns and rows show, as the tiles' data attributes say. */
  private shown = "";
  /**
   * Told when lines move, for anything placed over the chart outside the
   * tiles: `now` from a frame of the chart's own, where what is placed over
   * it should be placed again before the frame is drawn, or it lags the
   * tiles by a frame.
   */
  onMove?: (now?: boolean) => void;
  /**
   * What is placed over the tiles and moves with them, if anything: given
   * the layer's own shift every frame, so that what is on it stays on its
   * stitch wherever the layer is put (see slideFor).
   */
  afloat?: HTMLElement;
  /**
   * Where the round numbers are put, if anywhere, rather than painted on the
   * chart: in a strip down the right-hand edge of the box wherever it is
   * along the chart, the strip pinned to the box's edge across, and this,
   * inside it, moved down with the layer; the strip shown only while the box
   * is at rest. See placeRuler and stillRuler.
   */
  ruler?: HTMLElement;
  /** The numbers in the ruler, each row's; and what they were put there for. */
  private readonly rulerLabels = new Map<number, HTMLSpanElement>();
  private rulerFor?: { on: boolean; places: Places; cell: number; scene: ChartScene };
  /** The box's padding to its right, which the ruler stays inside: see rulerAt. */
  private rulerPad?: number;
  /** How far the layer is put along now, in whole pixels of the screen: see onPixels. */
  private drawn = { x: 0, y: 0 };
  /**
   * The browser moving the layer, and what floats over it, with the box's
   * scroll itself, where it can: see slideWithScroll. Each element's
   * animations across and down, and what they were last made for.
   */
  private slider?: {
    across: Timeline;
    down: Timeline;
    moved: Map<HTMLElement, [Animation, Animation]>;
    /** The ruler's strip, slid across to stay at the box's edge and down with the layer: see rulerAt. */
    ruler?: { strip: HTMLElement; across: Animation; down: Animation };
    made: { across?: Made; down?: Made };
  };
  /**
   * Told, once the box has come to rest with the stitch being followed out
   * of it, which way the stitch is from the middle of the box: in degrees
   * clockwise from straight across to the right, to the nearest eighth of a
   * turn. Told nothing - undefined - once it is in the box again, or the box
   * is on its way to it. For the way back to it: see lookForFollow.
   */
  onAway?: (towards: number | undefined) => void;
  /** What onAway was last told. */
  private away?: number;
  /** A look at whether the stitch is out of sight, once the box comes to rest. */
  private awayLook = 0;
  /** A look at whether the box has come to rest, to show the round numbers again: see stillRuler. */
  private rulerLook = 0;
  /** The rest of the tiles to paint ahead, a couple at a time: see warm. */
  private warming = 0;
  /** When the view was made: until the box has had time to be sent to the stitch, it is not out of sight, only not there yet. */
  private readonly madeAt = performance.now();

  private readonly onScroll = () => {
    this.movedAt = performance.now();
    if (this.keepingTiles === "moving") this.container.classList.add("chart-tiles-keep");
    this.schedule();
  };
  /** Any scroll of the knitter's own stops a glide where it is, and lets go of whatever was kept still. */
  private readonly onOwnInput = () => {
    this.stopGlide();
    this.pin = undefined;
    this.stillFor = undefined;
  };
  private readonly onTouch = (event: TouchEvent) => {
    this.touching = event.touches.length > 0;
    this.onScroll();
  };
  private readonly watch?: ResizeObserver;

  constructor(
    private readonly container: HTMLDivElement,
    private readonly scroller: HTMLElement,
    private readonly sheet: HTMLElement,
  ) {
    this.columns.slide = (places) => this.slideFor(places, this.scrolledTo().left, true);
    this.rows.slide = (places) => this.slideFor(places, this.scrolledTo().top, false);
    this.layer = document.createElement("div");
    this.layer.className = "chart-layer";
    container.appendChild(this.layer);
    const Timeline = scrollTimelines();
    if (Timeline) {
      this.slider = {
        across: new Timeline({ source: scroller, axis: "x" }),
        down: new Timeline({ source: scroller, axis: "y" }),
        moved: new Map(),
        made: {},
      };
    }
    this.hot = document.createElement("div");
    this.hot.className = "chart-hot";
    this.layer.appendChild(this.hot);
    if (this.keepingTiles === "always") container.classList.add("chart-tiles-keep");
    // Changed on the panel: kept ready always or never from now on.
    this.offModes = onScrollModes(() => {
      const keep = this.keepingTiles;
      if (keep === "always") this.container.classList.add("chart-tiles-keep");
      if (keep === "off") this.container.classList.remove("chart-tiles-keep");
      this.schedule();
    });
    showScrollPanel();
    this.next = document.createElement("div");
    this.next.className = "chart-next";
    this.next.hidden = true;
    this.layer.appendChild(this.next);
    scroller.addEventListener("scroll", this.onScroll, { passive: true });
    scroller.addEventListener("wheel", this.onScroll, { passive: true });
    scroller.addEventListener("touchstart", this.onTouch, { passive: true });
    for (const event of ["touchstart", "wheel", "pointerdown", "keydown"]) scroller.addEventListener(event, this.onOwnInput, { passive: true });
    scroller.addEventListener("touchend", this.onTouch, { passive: true });
    scroller.addEventListener("touchcancel", this.onTouch, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      this.watch = new ResizeObserver(this.onScroll);
      this.watch.observe(scroller);
    }
    registry()?.push(this);
    // Diagnostics for a phone, from the address: see Hud, and .chart-tiles-layered.
    if (/[?&]hud\b/.test(window.location.href)) this.hud = new Hud();
    if (/[?&]tiles=layered\b/.test(window.location.href)) container.classList.add("chart-tiles-layered");
  }

  /** What the scroll harness reads of the view: see ViewProbe. */
  probe(): ViewProbe {
    const { scroller, sheet } = this;
    const view = this.showing();
    /*
     * The tiles across the box and the chart, from the chart's own top left,
     * that show an older chart than this one - and across the box and `by`
     * round it, which a phone may show for a moment before it tells of its
     * scroll, or bouncing at an end. The tiles are cut off at the chart's
     * edges, and a tile not made yet shows nothing at all.
     */
    const blankIn = (by: number) => {
      if (!this.content) return 0;
      const { width, height } = this.size();
      const [x0, x1] = [Math.max(view.x - by, -this.content.margin), Math.min(view.x + view.width + by, width)];
      const [y0, y1] = [Math.max(view.y - by, 0), Math.min(view.y + view.height + by, height)];
      const area = (a: Rect) => Math.max(0, a.x1 - a.x0) * Math.max(0, a.y1 - a.y0);
      const within = (a: Rect, b: Rect): Rect => ({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
      let blank = area({ x0, y0, x1, y1 });
      for (const tile of this.tiles.values()) {
        const shown = within({ x0: tile.x, y0: tile.y, x1: tile.x + tileSize, y1: tile.y + tileSize }, { x0, y0, x1, y1 });
        // Painted in part, what shows beyond the part is as old as a tile not painted at all.
        if (tile.painted === this.version) blank -= tile.part ? area(within(shown, tile.part)) : area(shown);
      }
      return Math.max(0, blank);
    };
    const blank = blankIn(0);
    // Half the margin painted round the box while lines ease: what is left of it once the box has moved on a frame.
    const near = blankIn(easingMargin / 2);
    const size = this.content ? this.size() : { width: 0, height: 0 };
    return {
      scroll: {
        left: scroller.scrollLeft,
        top: scroller.scrollTop,
        width: scroller.scrollWidth,
        height: scroller.scrollHeight,
        clientWidth: scroller.clientWidth,
        clientHeight: scroller.clientHeight,
      },
      sheet: { left: sheet.offsetLeft, top: sheet.offsetTop, width: sheet.offsetWidth, height: sheet.offsetHeight },
      shift: { x: this.columns.shift, y: this.rows.shift, targetX: this.columns.targetShift, targetY: this.rows.targetShift },
      moving: { columns: this.columns.moving, rows: this.rows.moving },
      touching: this.touching,
      follow: this.content?.follow,
      columnsShowing: this.columnMap?.count ?? 0,
      rowsShowing: this.rowMap?.count ?? 0,
      cell: this.content?.cell ?? 0,
      chart: size,
      unpainted: view.width * view.height > 0 ? blank / (view.width * view.height) : 0,
      unpaintedNear: view.width * view.height > 0 ? near / (view.width * view.height) : 0,
      cost: this.cost,
      paints: this.paints,
      paintTime: this.paintTime,
      place: this.placed?.at,
    };
  }

  /**
   * Show this. Whatever changed is repainted: everything in view for a new
   * layout, size or wool, and only the rows a stitch has changed for progress.
   */
  show(content: TileContent) {
    const was = this.content;
    /*
     * The stitch being worked stays where it is when it stops being outlined
     * - the knitting closed - until the box comes to rest: the box changes
     * size as the panel under it goes, and shows more of the chart, and the
     * lines that open or close for that do so about the middle of the box,
     * which would slide the stitch a few pixels, the chart seen to move as
     * the knitting closed. See keepStill.
     */
    if (was?.follow !== undefined && content.follow === undefined && was.scene === content.scene && this.followShowing()) {
      this.stillFor = was.follow;
      this.movedAt = performance.now();
    }
    this.content = content;
    this.shows++;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    if (!was || was.scene !== content.scene || !!was.collapse !== !!content.collapse) {
      this.reset(content);
    } else if (was.cell !== content.cell) {
      this.before = {
        columns: this.columns.places,
        rows: this.rows.places,
        x: this.columns.shift,
        y: this.rows.shift,
        cell: was.cell,
      };
      // The same lines showing, at the new size; which show is looked at again once the box has its new scroll.
      this.columns.reset(columnPlaces(this.columnMap!, content.cell, content.scene.breaks));
      this.rows.reset(rowPlaces(this.rowMap!, content.cell));
      this.version++;
    }
    const same =
      was !== undefined &&
      was.scene === content.scene &&
      was.cell === content.cell &&
      was.palette === content.palette &&
      was.yarnLabels === content.yarnLabels &&
      was.hatch === content.hatch &&
      was.onHold === content.onHold &&
      was.overlay === content.overlay &&
      was.colours === content.colours &&
      was.margin === content.margin &&
      !!was.collapse === !!content.collapse &&
      ratio === this.ratio;
    this.ratio = ratio;
    if (!same) this.version++;
    else if (was.progress !== content.progress) this.progressed(was.progress, content.progress);
    // The bracket of the stitch to hold next is painted in another colour: its tile and the last one's, painted again.
    if (same && was.holding !== content.holding) this.repaintOver([was.holding, content.holding]);
    /*
     * Drawn again with nothing new to show - what is placed over the tiles
     * placed again, as the lines move - there is nothing to bring up to date
     * here: the frame under way does that. Brought up to date anyway, the
     * lines eased on a step after what was placed over them was placed.
     */
    if (same && was.progress === content.progress && was.follow === content.follow && was.mark === content.mark && was.holding === content.holding) return;
    this.update(true);
  }

  /** A new chart: laid out at once as the box shows it from where it stands. */
  private reset(content: TileContent) {
    const { layout } = content.scene;
    this.container.dataset.columns = String(layout.columns);
    this.container.dataset.rows = String(layout.rows);
    this.stopGlide();
    this.placed = undefined;
    this.pin = undefined;
    this.stillFor = undefined;
    this.settlePlace();
    this.version++;
  }

  /**
   * Give the sheet a width. Scrolled from its right-hand edge, the box holds
   * that edge still, so the sheet's left-hand edge moves as it grows or
   * shrinks: the layer, put from where the box is along the sheet, is put
   * again for it, and nothing on it moves.
   */
  private sheetWidth(width: number) {
    this.sheet.style.width = `${width}px`;
    this.columns.follow();
  }

  /** The box as places are worked out for it (see place): its span each way, past the chart by its padding, the margin left for a join's arrow, and the round numbers. */
  private placeBox(): Box {
    const content = this.content!;
    const style = getComputedStyle(this.scroller);
    const pad = (side: "paddingLeft" | "paddingRight" | "paddingTop" | "paddingBottom") => parseFloat(style[side]) || 0;
    return {
      cell: content.cell,
      across: { size: this.scroller.clientWidth, near: pad("paddingLeft") + content.margin, far: gutter(content.cell) + pad("paddingRight"), home: scrollsFromRight(this.scroller) ? 1 : 0 },
      down: { size: this.scroller.clientHeight, near: pad("paddingTop"), far: pad("paddingBottom"), home: 0 },
    };
  }

  /**
   * Where the layer goes along the sheet, with lines laid out `places` and
   * the box scrolled to `scroll`: where the box is along the sheet, less
   * where it shows the chart from with the place where it stands in it (see
   * boxFor). The box shows the chart from where its place says, not from
   * where its scroll does: the two agree at rest, when the sheet takes the
   * chart's size (see fitSheet), and between rests the layer makes up the
   * difference. At a scroll other than the one the place was brought up to
   * date for - sampled for the browser to slide the layer by (see
   * slideWithScroll), or a frame on - the box shows the chart from as much
   * further along, as far as the chart goes: scrolled past its edge on a
   * sheet too long for it, the layer goes with the box.
   */
  private slideFor(places: Places, scroll: number, across: boolean): number {
    const placed = this.placed;
    const length = parseFloat(across ? this.sheet.style.width : this.sheet.style.height) || 0;
    if (!placed || length <= 0) return 0;
    const box = placed.box ?? this.placeBox();
    const span = across ? box.across : box.down;
    const room = length - (across ? gutter(box.cell) : 0) + span.near + span.far - span.size;
    const onSheet = this.within(scroll - (across ? this.sheet.offsetLeft : this.sheet.offsetTop), span.near, room);
    const total = places.start[0];
    let shows = boxFor(coordOf(places, across ? placed.at.column : placed.at.row, span), total, span);
    const since = placed.scroll ? scroll - (across ? placed.scroll.left : placed.scroll.top) : 0;
    const furthest = total + span.far - span.size;
    if (since !== 0 && furthest > 2 - span.near) shows = Math.min(furthest, Math.max(-span.near, shows + since));
    return onSheet - shows - (across ? (placed.slack?.x ?? 0) : (placed.slack?.y ?? 0));
  }

  /**
   * At rest: what of a pixel the box's scroll stands off
   * from where the place puts the box - a scroll is set only to the screen's
   * own pixels, and a drag across lines closed up costs a part of one (see
   * place's fold) - is taken as slack, the layer put as if the scroll did not
   * stand off at all. So at rest the layer lies at the sheet's corner, and
   * the place is left exactly as it was: moved to make the part of a pixel
   * up, it was a little further on at every rest, and a way there and back
   * with rests on it ended short of where it began. Not a whole pixel or
   * more, which is a scroll the box did not take: the layer stays where the
   * place puts it.
   */
  private takeSlack(placed: Placed) {
    const scroll = placed.scroll ?? this.scrolledTo();
    placed.slack = undefined;
    const off = { x: this.slideFor(this.columns.places, scroll.left, true), y: this.slideFor(this.rows.places, scroll.top, false) };
    placed.slack = { x: Math.abs(off.x) < 1 ? off.x : 0, y: Math.abs(off.y) < 1 ? off.y : 0 };
  }

  /** The scrolls at which the layer begins or stops going with the box: where the box comes to an edge of the chart. For the browser's keyframes: see slideWithScroll. */
  private placeEnds(across: boolean): number[] {
    const placed = this.placed;
    if (!placed?.scroll || !placed.box) return [];
    const span = across ? placed.box.across : placed.box.down;
    const places = across ? this.columns.places : this.rows.places;
    const total = places.start[0];
    const furthest = total + span.far - span.size;
    if (furthest <= 2 - span.near) return [];
    const shows = boxFor(coordOf(places, across ? placed.at.column : placed.at.row, span), total, span);
    const at = across ? placed.scroll.left : placed.scroll.top;
    return [at - (shows + span.near), at + (furthest - shows)];
  }

  /**
   * The place brought up to date with the box's scroll - dragged as far as
   * the scroll has gone since (see dragged) - and the lines with the place,
   * those the box shows from it sent for (see PlaceChart.screen), or laid
   * out at once on a new chart. Says which changed, and whether the place
   * went further than the box is long, when easing the lines would only
   * sweep them across it.
   */
  private settlePlace(): { columns: boolean; rows: boolean; far: boolean } {
    const content = this.content!;
    const box = this.placeBox();
    const scroll = this.scrolledTo();
    let placed = this.placed;
    let fresh = false;
    if (!placed || placed.scene !== content.scene) {
      // A new chart: at the corner the box is scrolled from - or wherever along it the box already stands (see placeAtScroll) - until it is sent somewhere.
      const { columns, rows } = content.scene.layout;
      const corner: Place = { column: box.across.home ? { line: 0, part: 1 } : { line: columns + 1, part: 0 }, row: { line: rows + 1, part: 0 } };
      placed = this.placed = { chart: new PlaceChart(content.scene, !!content.collapse), scene: content.scene, at: corner };
      if (scroll.left !== 0 || scroll.top !== 0) placed.at = this.placeAtScroll(placed, box, scroll);
      fresh = true;
    }
    let far = false;
    const was = placed.box;
    if (was && was.cell === box.cell && (was.across.size !== box.across.size || was.down.size !== box.down.size)) {
      // The box another size, showing what it showed from where it was: the place is whatever is now where it stands.
      const view = this.showing(true);
      // And the stitch being worked, in it, stays where it is as lines open and close for the box's new size.
      const kept = content.follow ?? this.stillFor;
      if (this.pin && placed.scroll) this.scrolledPin(scroll.left - placed.scroll.left, scroll.top - placed.scroll.top);
      const drawn = kept === undefined || this.glide || this.pin?.id === kept || !this.showingOf(kept) ? undefined : this.fromCorner(kept);
      if (drawn) this.pin = { id: kept!, ...drawn };
      placed.at = { column: placeUnder(this.columns.target, view.x, box.across), row: placeUnder(this.rows.target, view.y, box.down) };
      placed.slack = undefined;
    } else if (placed.scroll) {
      const [dx, dy] = [scroll.left - placed.scroll.left, scroll.top - placed.scroll.top];
      if (dx !== 0 || dy !== 0) {
        placed.at = dragged(placed.chart, box, placed.at, dx, dy);
        this.scrolledPin(dx, dy);
      }
      far = Math.abs(dx) > box.across.size || Math.abs(dy) > box.down.size;
    }
    placed.scroll = scroll;
    placed.box = box;
    const screen = placed.chart.screen(placed.at.column.line, placed.at.row.line, box);
    const same = (a: Uint8Array, b: Uint8Array | undefined) => !!b && a.length === b.length && a.every((on, k) => on === b[k]);
    const changed = { columns: fresh || !same(screen.columns.shows, this.columnMap?.shows), rows: fresh || !same(screen.rows.shows, this.rowMap?.shows), far };
    if (changed.columns) {
      this.columnMap = screen.columns;
      if (fresh) this.columns.reset(screen.across);
      else this.columns.send(screen.across);
    }
    if (changed.rows) {
      this.rowMap = screen.rows;
      if (fresh) this.rows.reset(screen.down);
      else this.rows.send(screen.down);
    }
    return changed;
  }

  /**
   * The place of a box found already scrolled along its
   * sheet, a view made anew under it - taken as at rest there, the sheet the
   * chart's size and the layer at its corner. Found by going round: the
   * lines that show from a place decide how far along them the box is, as
   * far as it is scrolled from the corner it is scrolled from, and so the
   * place under it.
   */
  private placeAtScroll(placed: Placed, box: Box, scroll: { left: number; top: number }): Place {
    let at = placed.at;
    for (let round = 0; round < 12; round++) {
      const screen = placed.chart.screen(at.column.line, at.row.line, box);
      const { across, down } = box;
      // Where the box shows the chart from: scrolled from the right, as far short of the furthest it goes as it is scrolled.
      const x = across.home ? screen.across.start[0] + across.far - across.size + scroll.left : scroll.left - across.near;
      const next: Place = { column: placeUnder(screen.across, x, across), row: placeUnder(screen.down, scroll.top - down.near, down) };
      const settled = next.column.line === at.column.line && next.row.line === at.row.line;
      at = next;
      if (settled) break;
    }
    return at;
  }

  /**
   * The box put, at once, where the point `point` of the chart stands
   * `inBox` - a stitch gone straight to, the point a zoom was about - with
   * the lines it shows there laid out and the sheet the chart's size, the
   * layer at its corner. Says where on the sheet the point then is, for the
   * box to be scrolled to: its scroll is then taken as found.
   */
  private putPlace(point: Place, inBox: { x: number; y: number }): { x: number; y: number } {
    const content = this.content!;
    const box = this.placeBox();
    if (!this.placed || this.placed.scene !== content.scene) this.settlePlace();
    const placed = this.placed!;
    placed.at = placeFor(placed.chart, box, point, inBox);
    placed.scroll = undefined;
    placed.slack = undefined;
    placed.box = box;
    this.pin = undefined;
    const screen = placed.chart.screen(placed.at.column.line, placed.at.row.line, box);
    this.columnMap = screen.columns;
    this.rowMap = screen.rows;
    const was = { across: this.columns.places, down: this.rows.places };
    this.columns.reset(screen.across);
    this.rows.reset(screen.down);
    // Only the tiles whose lines are put elsewhere are painted again: those painted ahead for a glide from afar, the lines there as they were, are kept (see warm).
    this.movedOn(was.across, this.columns.places, true);
    this.movedOn(was.down, this.rows.places, false);
    const size = this.size();
    this.sheet.style.width = `${size.width}px`;
    this.sheet.style.height = `${size.height}px`;
    for (const axis of [this.columns, this.rows]) axis.shift = axis.targetShift = 0;
    this.shiftLayer(0, 0);
    this.onMove?.();
    this.schedule();
    return { x: coordOf(screen.across, point.column, box.across), y: coordOf(screen.down, point.row, box.down) };
  }

  /**
   * A box `at` along the sheet as far as its scroll can take it: a phone
   * bouncing the box past an end moves what is on the sheet with it, as any
   * scroll would, the layer staying where the end put it.
   */
  private within(at: number, near: number, room: number) {
    return Math.min(room - near, Math.max(-near, at));
  }


  /**
   * Where the box is scrolled to, within the scrolls it can take. Bouncing
   * past an end, an iPhone tells of scrolls beyond it, which the box springs
   * back from by itself: taken as they came, the lines were laid out and the
   * chart's edges kept in the box for a box past the end, and the chart came
   * to rest as far short of its corner as the box had bounced past it.
   */
  private scrolledTo() {
    const box = this.scroller;
    const [lowest, highest] = scrollAcross(box);
    const deepest = box.scrollHeight - box.clientHeight;
    // A way it can't be scrolled at all, it doesn't bounce either.
    const within = (at: number, low: number, high: number) => (high > low ? Math.min(high, Math.max(low, at)) : at);
    return { left: within(box.scrollLeft, lowest, highest), top: within(box.scrollTop, 0, deepest) };
  }

  /** What of the chart the box shows, from the chart's own top left: where the lines are drawn, or going. */
  private showing(going = false) {
    const scroll = this.scrolledTo();
    const x = scroll.left - this.sheet.offsetLeft - (going ? this.columns.targetShift : this.columns.shift);
    const y = scroll.top - this.sheet.offsetTop - (going ? this.rows.targetShift : this.rows.shift);
    return { x, y, width: this.scroller.clientWidth, height: this.scroller.clientHeight };
  }

  /**
   * Mark stale the tiles lines moving from `was` to `now` change: columns if
   * `across`, rows if not. A line keeps its place while none before it - to
   * its left, or above it - opens or closes, so only the tiles from the
   * first line that moved on are drawn differently: those before it are
   * left as they are, which while lines ease is often half of what is in
   * view or more, a frame. A little before it, too, for what is drawn over
   * the edge of a cell: a marker's arrow, a round's number.
   */
  private movedOn(was: Places, now: Places, across: boolean) {
    if (was === now) return;
    let from = Infinity;
    for (let line = 0; line < now.start.length; line++) {
      if (was.start[line] !== now.start[line] || was.size[line] !== now.size[line]) {
        from = Math.min(from, was.start[line], now.start[line]);
      }
    }
    if (from === Infinity) return;
    const edge = from - 3 * this.content!.cell;
    this.tiles.forEach((tile) => {
      if ((across ? tile.x : tile.y) + tileSize > edge) {
        tile.again ||= tile.painted === this.version;
        tile.painted = -1;
      }
    });
  }

  /**
   * Mark stale the tiles over the stitches that changed from done to to do,
   * or back, and a few cells either side, for what is drawn over the edge of
   * a cell; and across the whole chart, the rows whose marker lines change
   * tense as they are worked (see markerRowsChanging), wherever the line is
   * along them. Only the tiles over the stitches: marked stale all the way
   * across their rows, the tiles of a round's beginning were stale by its
   * end, and painted afresh as the knitting went on to the next round, in
   * the frame it got there (see warm).
   */
  private progressed(from: number, to: number) {
    const { scene, cell } = this.content!;
    const [low, high] = from < to ? [from, to] : [to, from];
    if (high - low > 5000) {
      this.version++;
      return;
    }
    const { start: top, size: height } = this.rows.places;
    const { start: left, size: width } = this.columns.places;
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let id = low + 1; id <= high; id++) {
      const row = scene.rowOf[id];
      if (!row) continue;
      const column = scene.columnOf[id];
      x0 = Math.min(x0, left[column]);
      x1 = Math.max(x1, left[column] + width[column]);
      y0 = Math.min(y0, top[row]);
      y1 = Math.max(y1, top[row] + height[row]);
    }
    const reach = 3 * cell;
    const across = { x0: x0 - reach, x1: x1 + reach };
    let [b0, b1] = [Infinity, -Infinity];
    const rows = scene.layout.rows;
    for (const row of markerRowsChanging(scene, from, to)) {
      if (row < 1 || row > rows) continue;
      b0 = Math.min(b0, top[row]);
      b1 = Math.max(b1, top[row] + height[row]);
    }
    this.tiles.forEach((tile) => {
      // A row up and down too: a turned stitch's veil covers its part in the row above (see paintRegion's doubles).
      const over = tile.y < y1 + cell && tile.y + tileSize > y0 - cell && tile.x < across.x1 && tile.x + tileSize > across.x0;
      const lined = tile.y < b1 && tile.y + tileSize > b0;
      if (over || lined) tile.painted = -1;
    });
  }

  /** The tiles over these stitches, to be painted again. */
  private repaintOver(ids: (number | undefined)[]) {
    const { scene, cell } = this.content!;
    const { start: top, size: height } = this.rows.places;
    const { start: left, size: width } = this.columns.places;
    for (const id of ids) {
      const row = id === undefined ? 0 : scene.rowOf[id];
      if (id === undefined || !row) continue;
      const column = scene.columnOf[id];
      this.tiles.forEach((tile) => {
        const over =
          tile.x < left[column] + width[column] + cell && tile.x + tileSize > left[column] - cell &&
          tile.y < top[row] + height[row] + cell && tile.y + tileSize > top[row] - cell;
        if (over) tile.painted = -1;
      });
    }
  }

  private schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.update();
    });
  }

  /** Whether the stitch to be worked next is on screen, as drawn now. */
  private followShowing(): boolean {
    const follow = this.content!.follow;
    return follow !== undefined && this.showingOf(follow);
  }

  /** Whether a stitch is on screen, as drawn now. */
  private showingOf(id: number): boolean {
    return this.showingAcross(id) && this.showingDown(id);
  }

  /** Whether a stitch's column is in the box, as drawn now, and its row; whether or not the other is. */
  private showingAcross(id: number): boolean {
    const at = this.placeOnLayer(id);
    const view = this.showing();
    return !!at && at.x < view.x + view.width && at.x + at.width > view.x;
  }

  private showingDown(id: number): boolean {
    const at = this.placeOnLayer(id);
    const view = this.showing();
    return !!at && at.y < view.y + view.height && at.y + at.height > view.y;
  }

  /** The chart's width on the sheet, with room for the round numbers, and its height. */
  private size() {
    const content = this.content!;
    /*
     * In whole pixels: zoomed out, a cell is a part of a pixel and so the
     * chart may be, and the sheet's offset in the box, read in whole pixels,
     * would then be a pixel out from where its scroll puts it - the layer
     * slid a pixel at an end, never quite at rest.
     */
    return {
      width: whole(this.columns.places.start[0] + gutter(content.cell)),
      height: whole(this.rows.places.start[0]),
    };
  }

  /**
   * A stitch kept where it is in the box while lines ease: the stitch being
   * worked, as the box changes size - the knitting opened or closed, a hint
   * come or gone - and shows more or less of the chart (see settlePlace).
   * The lines that open or close for that do so about the place, under the
   * middle of the box, and would slide the stitch a row or a column: closing
   * the knitting, the chart was seen to move. So the place is dragged, each
   * frame, by however far the stitch is drawn from where it was, and it is
   * the rest that moves round the stitch. Kept only from what the lines do:
   * a scroll of the box takes it along, as it takes everything (see
   * scrolledPin). Let go of at rest, or as soon as the knitter scrolls the
   * box or it is sent somewhere.
   */
  private keepStill() {
    const pin = this.pin;
    const placed = this.placed;
    if (!pin || !placed?.box || this.glide || this.touching) return;
    const drawn = this.fromCorner(pin.id);
    if (!drawn) {
      this.pin = undefined;
      return;
    }
    // Further from the corner than it was: the box goes on after it, across the way the box is scrolled.
    const dx = (scrollsFromRight(this.scroller) ? -1 : 1) * (drawn.x - pin.x);
    const dy = drawn.y - pin.y;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
    placed.at = dragged(placed.chart, placed.box, placed.at, dx, dy);
    this.columns.follow();
    this.rows.follow();
  }

  /**
   * Where a stitch is drawn in the box, from the corner the box is scrolled
   * from - its top, and its right-hand edge or its left: the corner that
   * stays where it is on the chart as the box changes size. Nowhere while
   * its column or row is closed up.
   */
  private fromCorner(id: number): { x: number; y: number } | undefined {
    const at = this.placeOnLayer(id);
    if (!at) return undefined;
    const view = this.showing();
    const x = at.x - view.x;
    return { x: scrollsFromRight(this.scroller) ? view.width - x : x, y: at.y - view.y };
  }

  /**
   * The box scrolled by `dx` and `dy` with a stitch kept still: where it is
   * kept goes with the scroll. The page scrolls the box itself as the
   * knitting opens and closes, to hold the chart where it was on screen
   * while everything round it is rearranged: kept where it was in the box,
   * the stitch was carried back against that scroll, and the chart moved
   * down the screen by as far as its box had.
   */
  private scrolledPin(dx: number, dy: number) {
    const pin = this.pin;
    if (!pin) return;
    this.pin = { id: pin.id, x: pin.x + (scrollsFromRight(this.scroller) ? dx : -dx), y: pin.y - dy };
  }

  /**
   * The sheet and the box's scroll brought back in step with the place, at
   * rest. Nothing here sets the box's scroll while it is moving: a phone
   * ignores a scroll set mid-fling, or stops the fling for it. So while the
   * box moves the sheet keeps its size - or grows, which never moves a
   * scroll - and the layer makes up the difference between where the scroll
   * has the box and where its place has it (see slideFor). At rest the sheet
   * takes the chart's size, the layer goes back to its corner, and the box is
   * scrolled by however far the layer had moved, in the same frame, so that
   * nothing on screen moves and every edge is in reach. Says whether the
   * layer moved, and with it every place on the sheet.
   */
  private fitSheet(time: number): boolean {
    const wanted = this.size();
    const style = this.sheet.style;
    const placed = this.placed;
    const still = !this.touching && !this.columns.moving && !this.rows.moving && time - this.movedAt >= settling;
    const width = parseFloat(style.width) || 0;
    const height = parseFloat(style.height) || 0;
    // By half a pixel or more: the place is kept as it is, and what of a pixel a scroll can't make up is taken as slack (see takeSlack).
    const shifted = Math.abs(this.columns.shift) >= 0.5 || Math.abs(this.rows.shift) >= 0.5;
    if (!still) {
      if (width === 0) {
        // Nothing on it yet to keep still.
        this.sheetWidth(wanted.width);
        style.height = `${wanted.height}px`;
      } else {
        /*
         * The layer stays where the place puts it as lines open, and the
         * chart may come to lie past the sheet's far edges - its left,
         * scrolled from the right, and its foot - where the box's scroll
         * would stop short of it until rest. So the sheet grows that way,
         * under the layer, which moves nothing and never the scroll. Past
         * its other edges it can't, and what lies there is out of reach
         * until rest; and it never shrinks while the box moves, so that
         * past the chart's edge the box scrolls on with the chart still.
         */
        const past = scrollsFromRight(this.scroller) ? -this.columns.targetShift : this.columns.targetShift + wanted.width - width;
        if (past > 0.5) this.sheetWidth(width + Math.ceil(past));
        const below = this.rows.targetShift + wanted.height - height;
        if (below > 0.5) style.height = `${height + Math.ceil(below)}px`;
      }
      /*
       * Looked at again until at rest, while there is something to put right
       * then: the layer off its corner by any part of a pixel, the sheet, or
       * a stitch kept still to let go of. A finger still down looks again
       * itself when it lifts.
       */
      const off = this.columns.shift !== 0 || this.rows.shift !== 0;
      const owed = off || width !== wanted.width || height !== wanted.height || this.pin !== undefined || this.stillFor !== undefined;
      if (!this.touching && owed) this.schedule();
      return false;
    }
    this.pin = undefined;
    this.stillFor = undefined;
    if (!shifted && width === wanted.width && height === wanted.height) {
      if (placed && (this.columns.shift !== 0 || this.rows.shift !== 0)) {
        this.takeSlack(placed);
        // Looked at once more: what could not be taken up is the scroll's to make.
        this.schedule();
      }
      return false;
    }
    /*
     * Read before the sheet shrinks, which may cut the box's scroll back to
     * fit: the layer is put for the scroll as it was, on the sheet as it now
     * is, and the box scrolled by as far as that leaves it from its corner -
     * nothing, scrolled from the right, when the columns that closed were
     * all to the left of the box, as they most often are. A scroll set here
     * can be lost on a phone scrolling the box itself; one not set cannot.
     */
    const { left, top } = this.scrolledTo();
    style.width = `${wanted.width}px`;
    style.height = `${wanted.height}px`;
    const x = clean(this.slideFor(this.columns.places, left, true));
    const y = clean(this.slideFor(this.rows.places, top, false));
    /*
     * The same place, at the scroll the box is about to have - said before
     * the layer is put, which is put for every scroll round about (see
     * slideWithScroll): made for the scroll as it was, the layer stood, for
     * the frame until it was put again, as far from where it goes as the
     * scroll had been moved.
     */
    if (placed) placed.scroll = { left: Math.abs(x) >= 0.5 ? left - x : left, top: Math.abs(y) >= 0.5 ? top - y : top };
    for (const axis of [this.columns, this.rows]) axis.shift = axis.targetShift = 0;
    this.shiftLayer(0, 0);
    if (Math.abs(x) >= 0.5) this.scroller.scrollLeft = left - x;
    if (Math.abs(y) >= 0.5) this.scroller.scrollTop = top - y;
    if (placed) {
      placed.scroll = this.scrolledTo();
      this.takeSlack(placed);
    }
    return shifted;
  }

  /**
   * Bring everything up to date with what is in view. `drawing` while the
   * chart itself is being drawn: then anything placed over the tiles is told
   * lines moved on the next frame, not in the middle of the drawing, which
   * would only draw it again.
   */
  update(drawing = false) {
    const content = this.content;
    if (!content) return;
    const time = performance.now();
    let moved = false;
    const changed = this.settlePlace();
    const now = changed.far || this.cost > budget || reducedMotion();
    for (const [axis, across, sent] of [[this.columns, true, changed.columns], [this.rows, false, changed.rows]] as const) {
      if (!sent) continue;
      const was = axis.places;
      axis.go(time, now);
      this.movedOn(was, axis.places, across);
      moved = true;
    }
    for (const [axis, across] of [[this.columns, true], [this.rows, false]] as const) {
      if (!axis.moving) continue;
      const was = axis.places;
      // Finished at once when the frames of easing have turned out too slow.
      axis.step(time, this.cost > budget);
      this.movedOn(was, axis.places, across);
      moved = true;
    }
    this.keepStill();
    const shown = `${this.columnMap?.count ?? 0}|${this.rowMap?.count ?? 0}`;
    if (shown !== this.shown) {
      this.shown = shown;
      this.container.dataset.columnsShowing = String(this.columnMap?.count ?? 0);
      this.container.dataset.rowsShowing = String(this.rowMap?.count ?? 0);
    }
    // The layer goes where the place and the box's scroll put it, every frame.
    this.columns.follow();
    this.rows.follow();
    const rebased = this.fitSheet(time);
    // And again for the sheet as it is now, given a size or brought to rest.
    this.columns.follow();
    this.rows.follow();
    const [x, y] = this.onPixels(this.columns.shift, this.rows.shift);
    this.shiftLayer(x, y);
    this.paintTiles(content, time, moved);
    if (this.keepingTiles === "moving" && this.container.classList.contains("chart-tiles-keep")) {
      const resting = !this.touching && !this.columns.moving && !this.rows.moving && time - this.movedAt >= settling;
      if (resting) this.container.classList.remove("chart-tiles-keep");
      else this.schedule();
    }
    this.hud?.frame(time, this.paints, this.paintTime, this.heading, this.past, this.paintedAhead());
    this.placeNext(content);
    this.placeRuler(content);
    this.stillRuler(time);
    this.lookForFollow(time);
    if (this.columns.moving || this.rows.moving) this.schedule();
    if (moved || rebased || this.toTell) {
      if (drawing) {
        this.toTell = true;
        this.schedule();
      } else {
        this.toTell = false;
        this.onMove?.(true);
      }
    }
  }

  /**
   * The layer moved by `x` and `y`, but put on whole pixels of the screen's
   * own: the tiles are painted at the screen's pixels, and only drawn on
   * them are they sharp. Put a part of a pixel off, every line is smeared
   * across two; moved by parts of a pixel as lines ease or the layer slides,
   * they shimmer, sharp one frame and smeared the next. So the layer goes to
   * the nearest whole pixel, from wherever the page has put the tiles' box,
   * which may be no whole pixel itself - a third of a pixel at most, on a
   * phone, and nothing anyone could see move.
   */
  private onPixels(x: number, y: number): [number, number] {
    const ratio = window.devicePixelRatio || 1;
    const origin = this.container.getBoundingClientRect();
    const snap = (at: number, by: number) => clean(Math.round((at + by) * ratio) / ratio - at);
    return [snap(origin.left, x), snap(origin.top, y)];
  }

  private paintTiles(content: TileContent, time: number, moved: boolean) {
    const view = this.showing();
    // Which way the box is going, and how fast: see below, and `lead`.
    const { heading } = this;
    // At least a frame, the box having gone as far in no time at all only as a frame's worth.
    const since = Math.max(16, time - heading.time);
    for (const axis of ["x", "y"] as const) {
      const by = view[axis] - this.lastView[axis];
      if (Math.abs(by) > 0.5) {
        heading[axis] = Math.sign(by);
        heading.at[axis] = time;
        heading.speed[axis] = heading.speed[axis] / 2 + Math.abs(by) / since / 2;
      } else if (time - heading.at[axis] > headingFor) {
        heading[axis] = 0;
        heading.speed[axis] = 0;
      }
    }
    heading.time = time;
    this.lastView = { x: view.x, y: view.y };
    // How far past the box to paint on each side: further on the side it is going, the faster it goes.
    const onward = (axis: "x" | "y") => Math.min(furthest, Math.max(ahead, heading.speed[axis] * lead));
    const past = {
      x0: heading.x < 0 ? onward("x") : ahead,
      x1: heading.x > 0 ? onward("x") : ahead,
      y0: heading.y < 0 ? onward("y") : ahead,
      y1: heading.y > 0 ? onward("y") : ahead,
    };
    this.past = past;
    const { margin } = content;
    const size = this.size();
    const chartWidth = size.width + margin;
    const chartHeight = size.height;
    // Tiles are counted from the room left of the chart, so that is painted too.
    const span = (from: number, to: number, extent: number) => [
      Math.max(0, Math.floor(from / tileSize)),
      Math.min(Math.ceil(extent / tileSize) - 1, Math.floor((to - 1) / tileSize)),
    ];
    const near = (x0: number, x1: number, y0: number, y1: number) => [
      ...span(x0 + margin, x1 + margin, chartWidth),
      ...span(y0, y1, chartHeight),
    ];
    const [vx0, vx1, vy0, vy1] = near(view.x, view.x + view.width, view.y, view.y + view.height);
    const [tx0, tx1, ty0, ty1] = near(view.x - past.x0, view.x + view.width + past.x1, view.y - past.y0, view.y + view.height + past.y1);
    const state = this.stateFor(content);
    this.clock++;
    const wanted = new Set<string>();
    const stale: Tile[] = [];
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const key = `${tx}|${ty}`;
        wanted.add(key);
        let tile = this.tiles.get(key);
        if (!tile) {
          const canvas = this.canvas();
          tile = { key, tx, x: 0, y: ty * tileSize, canvas, painted: -1, used: 0, placed: false };
          this.tiles.set(key, tile);
        }
        // From the chart's own left edge, which moves against the tiles as the room left of it does with the cell size.
        tile.x = tx * tileSize - margin;
        tile.used = this.clock;
        if (tile.painted !== this.version) stale.push(tile);
      }
    }
    // What is in view first, then what is about to be, while there is time.
    const inView = (tile: Tile) => tile.tx >= vx0 && tile.tx <= vx1 && tile.y / tileSize >= vy0 && tile.y / tileSize <= vy1;
    /*
     * While lines ease, every tile is drawn afresh each frame, so of each
     * tile only the part in view and a little round it is painted: the rest
     * of a tile would be painted only to be painted again the next frame. It
     * is painted once the lines come to rest. Painting what could not be
     * shown, it was most of the work of a frame of easing, and on a phone the
     * frames came late for it. A little round it, but `ahead` on the side
     * the box is going: a phone scrolls on ahead of what it has told of, and
     * bounces past an end, so more shows that way than the scroll says - a
     * box painted only as far as the scroll put it showed blank paper there.
     * The way it is going is kept a little while: a busy phone tells of its
     * scroll every other frame, and the box seemingly still for a frame went
     * on the next by a frame's worth and more.
     */
    const easing = this.columns.moving || this.rows.moving;
    /*
     * Lines easing open or shut slide the box across them one way while the
     * scroll may take it the other, and which way it went last frame says
     * little of the next: a fling begun as columns ease went the width of
     * the margin and more the other way in a frame, and showed old chart
     * along its leading edge. So across lines that are easing, it is `ahead`
     * either side.
     */
    const [easeX, easeY] = [this.columns.moving, this.rows.moving];
    const shown: Rect = {
      x0: view.x - (easeX || heading.x < 0 ? past.x0 : easingMargin),
      y0: view.y - (easeY || heading.y < 0 ? past.y0 : easingMargin),
      x1: view.x + view.width + (easeX || heading.x > 0 ? past.x1 : easingMargin),
      y1: view.y + view.height + (easeY || heading.y > 0 ? past.y1 : easingMargin),
    };
    const partOf = (tile: Tile): Rect => ({
      x0: Math.max(tile.x, shown.x0),
      y0: Math.max(tile.y, shown.y0),
      x1: Math.min(tile.x + tileSize, shown.x1),
      y1: Math.min(tile.y + tileSize, shown.y1),
    });
    // A tile painted in part wants painting again for any more of it to show, or once the lines are at rest.
    for (const tile of this.tiles.values()) {
      if (tile.painted !== this.version || !tile.part || !wanted.has(tile.key)) continue;
      const needed = partOf(tile);
      if (!easing || !covers(tile.part, needed)) stale.push(tile);
    }
    let left = false;
    const fresh = stale.filter(inView);
    const again = fresh.every((tile) => tile.again);
    for (const tile of fresh) this.paint(tile, content, state, easing ? partOf(tile) : undefined);
    const spent = performance.now() - time;
    /*
     * A phone too slow to ease the lines has them moved at once instead,
     * until it is quick enough again. Counted in the frames that paint again
     * what lines moved, as every frame of easing does - and not in one that
     * paints tiles for the first time as the chart is, opened or zoomed or
     * scrolled to, which is slower, the first of all much slower, and says
     * little of a frame of easing: counted, a chart slow to open had the
     * first columns to open after it jump open, however long after, on a
     * machine that eases them well enough.
     */
    if (moved && fresh.length > 0 && again) this.cost = this.cost * 0.6 + spent * 0.4;
    if (easing) {
      // And the tiles round the box, as far as is painted round it: see above.
      for (const tile of stale) if (!inView(tile)) this.paint(tile, content, state, partOf(tile));
      return this.keep(wanted);
    }
    /*
     * Then round the box, nearest first, while there is time; but what is
     * just past the box is painted whatever the time, if only in part: it
     * is what a fling or a bounce shows next, before the page has said so.
     */
    const meets = (part: Rect) => part.x1 > part.x0 && part.y1 > part.y0;
    const round = stale.filter((tile) => !inView(tile));
    const distance = (tile: Tile) =>
      Math.max(0, view.x - tile.x - tileSize, tile.x - view.x - view.width) +
      Math.max(0, view.y - tile.y - tileSize, tile.y - view.y - view.height);
    round.sort((a, b) => distance(a) - distance(b));
    for (const tile of round) {
      if (performance.now() - time <= spent + spare) this.paint(tile, content, state);
      else {
        left = true;
        const part = partOf(tile);
        const had = tile.painted === this.version ? tile.part : undefined;
        if (meets(part) && !(had && covers(had, part))) this.paint(tile, content, state, part);
      }
    }
    if (left) this.schedule();
    this.keep(wanted);
  }

  /**
   * The tiles the box will show with the stitch `id` brought `inBox`, painted
   * ahead while there is nothing else to do: the next round's beginning,
   * while the knitting is along this one. Going on to it, the box goes from
   * the chart's far side to its right-hand edge (see glideTo), and
   * every tile it showed there was painted in the frame it got there, most
   * of that frame's work - the tiles of a round's beginning long since given
   * up for those along it, or stale. Painted with the lines as they are now,
   * which one row up from the rows in view they mostly still are; kept as
   * used now, and looked at again after every stitch, so that they are kept
   * as the knitting goes on along the round, and painted again only where
   * something on them has changed.
   */
  warm(id: number, inBox: { x: number; y: number }) {
    clearTimeout(this.warming);
    const content = this.content;
    if (!content || this.touching || this.glide || this.columns.moving || this.rows.moving) return;
    const at = this.placeOnLayer(id);
    if (!at) return;
    const { margin } = content;
    const view = this.showing();
    const size = this.size();
    // As far along and down the chart as the box can go.
    const x = Math.min(Math.max(at.x - inBox.x, -margin), Math.max(size.width - view.width, -margin));
    const y = Math.min(Math.max(at.y - inBox.y, 0), Math.max(size.height - view.height, 0));
    /*
     * The stretch the box will show on its way: from where the glide sets off,
     * a box short of there, put at once (see glideTo). Nearer than
     * that, it glides from where it is, over what is painted round the box
     * already, and there is nothing to paint ahead.
     */
    const far = (to: number, from: number, extent: number) => Math.abs(to - from) > extent * glideFarOff;
    if (!far(x, view.x, view.width) && !far(y, view.y, view.height)) return;
    const setOff = (to: number, from: number, extent: number) => (far(to, from, extent) ? to - Math.sign(to - from) * extent : to);
    const [x0, y0] = [setOff(x, view.x, view.width), setOff(y, view.y, view.height)];
    const span = (from: number, to: number, extent: number) => [
      Math.max(0, Math.floor(from / tileSize)),
      Math.min(Math.ceil(extent / tileSize) - 1, Math.floor((to - 1) / tileSize)),
    ];
    const [tx0, tx1] = span(Math.min(x, x0) + margin, Math.max(x, x0) + view.width + margin, size.width + margin);
    const [ty0, ty1] = span(Math.min(y, y0), Math.max(y, y0) + view.height, size.height);
    const state = this.stateFor(content);
    // A couple of tiles at a time, from the foot of the box up, where the stitch goes, so as never to keep a tap waiting long.
    let painted = 0;
    for (let ty = ty1; ty >= ty0; ty--) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const key = `${tx}|${ty}`;
        let tile = this.tiles.get(key);
        if (!tile) {
          tile = { key, tx, x: 0, y: ty * tileSize, canvas: this.canvas(), painted: -1, used: 0, placed: false };
          this.tiles.set(key, tile);
        }
        tile.x = tx * tileSize - margin;
        tile.used = this.clock;
        if (tile.painted === this.version && !tile.part) continue;
        if (painted === 2) {
          this.warming = window.setTimeout(() => this.warm(id, inBox), 40);
          return;
        }
        this.paint(tile, content, state);
        painted++;
      }
    }
  }

  /** Keep only as many canvases as a phone can spare, beyond those `wanted`: the longest unused go first. */
  private keep(wanted: Set<string>) {
    // The tiles wanted on the layer Safari keeps the pictures of, and the rest off it.
    if (this.keepingTiles !== "off") {
      for (const tile of this.tiles.values()) {
        if (!tile.placed) continue;
        const parent = wanted.has(tile.key) ? this.hot : this.layer;
        if (tile.canvas.parentNode !== parent) parent.appendChild(tile.canvas);
      }
    }
    if (this.tiles.size <= most) return;
    const old = [...this.tiles.values()].filter((tile) => !wanted.has(tile.key)).sort((a, b) => a.used - b.used);
    for (const tile of old.slice(0, this.tiles.size - most)) this.release(tile);
  }

  private stateFor(content: TileContent): PaintState {
    return {
      cell: content.cell,
      left: this.columns.places.start,
      width: this.columns.places.size,
      top: this.rows.places.start,
      height: this.rows.places.size,
      palette: content.palette,
      yarnLabels: content.yarnLabels,
      progress: content.progress,
      hatch: content.hatch,
      onHold: content.onHold,
      holding: content.holding,
      overlay: content.overlay,
      colours: content.colours,
      ratio: this.ratio,
      // Put in the ruler instead: see placeRuler.
      numbers: !this.rulered(content),
    };
  }

  /**
   * The layer, and what floats over it, put `x` and `y` along from the
   * sheet's corner: by the browser itself as the box scrolls, where it can
   * (see slideWithScroll), and here otherwise.
   */
  private shiftLayer(x: number, y: number) {
    this.drawn = { x, y };
    const strip = this.ruler?.parentElement;
    if (this.slider) {
      // Where it is now, under the keyframes: what shows when the box can't be scrolled that way, and its timeline is idle.
      for (const element of [this.layer, this.afloat]) {
        if (!element) continue;
        element.style.translate = x ? `${x}px 0px` : "";
        element.style.transform = y ? `translateY(${y}px)` : "";
      }
      // And the ruler's strip, at the box's edge across and down with the layer: see rulerAt.
      if (strip && this.content) {
        strip.style.translate = `${this.rulerAt(this.scrolledTo().left)}px 0px`;
        strip.style.transform = y ? `translateY(${y}px)` : "";
      }
      this.slideWithScroll();
      return;
    }
    // Pinned to the box's edge by the browser (see .chart-ruler), the ruler goes down with the layer.
    if (this.ruler) this.ruler.style.transform = y ? `translateY(${y}px)` : "";
    const transform = x || y ? `translate(${x}px, ${y}px)` : "";
    this.layer.style.transform = transform;
    if (this.afloat) this.afloat.style.transform = transform;
  }

  /**
   * The layer slid with the box's scroll by the browser, as it draws each
   * frame, rather than here once it has told of the scroll.
   *
   * Until the chart comes to rest the layer may be off the sheet's corner,
   * and where it goes then depends on the scroll: it stays where it is on
   * the sheet while the box scrolls over the chart, and goes with the box
   * once the box has come to an edge of the chart (see slideFor). Put there
   * from here, it is put a frame after the scroll it was worked out for: a
   * phone scrolls the box itself, frame by frame, and tells the page of it
   * after. Wherever the layer slides, the chart then went on unevenly, a
   * step ahead of where it should be on one frame and behind it on the next,
   * and now and then back a few pixels - the stutter an iPhone showed across
   * the bottom of the chart.
   *
   * So the layer is given keyframes over the box's scroll timelines: where
   * it goes at scrolls up to a box either side of the box, a 16th of a box
   * apart, where the slide bends - the box come to an edge of the chart (see
   * placeEnds) - and at either end. The browser puts it between them as it
   * scrolls, in the same frame. They are made again when the lines move, the
   * place is put somewhere a scroll did not take it, the sheet changes size
   * or the box comes within half a box of the end of the stretch sampled;
   * never only for a scroll. While lines ease they move every frame, and the
   * keyframes are made every frame, for half a box either side: few enough
   * that the browser drops no more frames for it than for the layer held
   * still.
   *
   * Never held still meanwhile, though, put where it goes from here: on an
   * iPhone, scrolling diagonally up a yoke whose columns eased on and off,
   * the layer went back and forth between where the browser put it and where
   * it had been a frame before - by as far as the box scrolls in a frame,
   * through the slide: 51 points one way, 29 back the next.
   */
  private slideWithScroll() {
    const slider = this.slider!;
    for (const element of [this.layer, this.afloat]) {
      if (!element || slider.moved.has(element)) continue;
      const still = [{ translate: "0px 0px" }, { translate: "0px 0px" }];
      const across = element.animate(still, { timeline: slider.across, fill: "both" } as KeyframeAnimationOptions);
      const down = element.animate([{ transform: "none" }, { transform: "none" }], { timeline: slider.down, fill: "both" } as KeyframeAnimationOptions);
      slider.moved.set(element, [across, down]);
      slider.made = {};
    }
    const strip = this.ruler?.parentElement;
    if (strip && slider.ruler?.strip !== strip) {
      const still = [{ translate: "0px 0px" }, { translate: "0px 0px" }];
      const across = strip.animate(still, { timeline: slider.across, fill: "both" } as KeyframeAnimationOptions);
      const down = strip.animate([{ transform: "none" }, { transform: "none" }], { timeline: slider.down, fill: "both" } as KeyframeAnimationOptions);
      slider.ruler = { strip, across, down };
      // Slid by the browser rather than pinned: see .chart-ruler-slid.
      strip.parentElement?.classList.add("chart-ruler-slid");
      slider.made = {};
    }
    const box = this.scroller;
    const ratio = window.devicePixelRatio || 1;
    const snap = (at: number, by: number) => clean(Math.round((at + by) * ratio) / ratio - at);
    const scroll = this.scrolledTo();
    /*
     * Where the tiles' box would be on screen with the box scrolled to
     * nought: at a scroll, that less the scroll (see onPixels). By the
     * scroll as drawn, which is where the tiles' box is: the scroll harness
     * tells of scrolls past an end, as an iPhone bounces, without the box
     * going past it (see e2e/scroll/recorder.js).
     */
    const drawnAt = (name: "scrollLeft" | "scrollTop") => Object.getOwnPropertyDescriptor(Element.prototype, name)!.get!.call(box) as number;
    const rect = this.container.getBoundingClientRect();
    const origin = { left: rect.left + drawnAt("scrollLeft"), top: rect.top + drawnAt("scrollTop") };
    const ids = (places: Places) => {
      let id = placesIds.get(places);
      if (id === undefined) placesIds.set(places, (id = ++placesCount));
      return id;
    };
    const axes = [
      {
        name: "across" as const,
        axis: this.columns,
        at: scroll.left,
        range: scrollAcross(box),
        size: box.clientWidth,
        // Scrolled from the right, the timeline begins at the right-hand edge.
        progress: (at: number, [lowest, highest]: [number, number]) => (scrollsFromRight(box) ? highest - at : at - lowest) / (highest - lowest),
        slide: (at: number) => this.slideFor(this.columns.places, at, true),
        ends: this.placeEnds(true),
        side: "left" as const,
        frame: (by: number) => ({ translate: `${by}px 0px` }),
        index: 0,
        sheet: `${this.sheet.style.width}|${this.sheet.offsetLeft}|${Math.round(origin.left * ratio)}`,
      },
      {
        name: "down" as const,
        axis: this.rows,
        at: scroll.top,
        range: [0, Math.max(0, box.scrollHeight - box.clientHeight)] as [number, number],
        size: box.clientHeight,
        progress: (at: number, [lowest, highest]: [number, number]) => (at - lowest) / (highest - lowest),
        slide: (at: number) => this.slideFor(this.rows.places, at, false),
        ends: this.placeEnds(false),
        side: "top" as const,
        frame: (by: number) => ({ transform: `translateY(${by}px)` }),
        index: 1,
        sheet: `${this.sheet.style.height}|${this.sheet.offsetTop}|${Math.round(origin.top * ratio)}`,
      },
    ];
    for (const { name, axis, at, range, size, progress, slide, ends, side, frame, index, sheet } of axes) {
      const [lowest, highest] = range;
      // The layer goes where the place puts it: made again when that has moved by a part of a pixel anyone could see.
      const byPlace = `${Math.round(slide(at) * 4)}|${ends.map((end) => Math.round(end)).join(",")}`;
      const key = `${ids(axis.places)}|${lowest}|${highest}|${size}|${sheet}|${byPlace}`;
      const made = slider.made[name];
      const easing = axis.moving;
      // Half as far while lines ease, made again every frame.
      const reach = easing ? size / 2 : size;
      // Still good: the same lines, put by the same place, and the box well inside the stretch sampled, or that stretch reaching the end.
      if (made && !made.easing && made.key === key && (at - made.from >= reach / 2 || made.from <= lowest) && (made.to - at >= reach / 2 || made.to >= highest)) continue;
      const from = Math.max(lowest, at - reach);
      const to = Math.min(highest, at + reach);
      let frames: Keyframe[];
      if (highest - lowest <= 1) {
        const by = snap(origin[side] - at, slide(at));
        frames = [{ offset: 0, ...frame(by) }, { offset: 1, ...frame(by) }];
      } else {
        // At the same scrolls each time they are made, whatever the box's own: made afresh as lines ease, the layer then goes between the same points.
        // On whole pixels of the screen, as the scroll is, so that the steps between keyframes are too: see below.
        const step = Math.max(2, Math.round((size / 16) * ratio) / ratio);
        const scrolls = new Set([lowest, highest]);
        for (let s = lowest + Math.ceil((from - lowest) / step) * step; s <= to; s += step) scrolls.add(s);
        // And where the slide bends: on whole pixels, as the rest.
        for (const end of ends) if (end > lowest && end < highest) scrolls.add(lowest + Math.round((end - lowest) * ratio) / ratio);
        // And every half a box for two boxes beyond, should the browser scroll on that far before they are made again.
        const far = step * Math.max(1, Math.round(size / 2 / step));
        for (let k = 1; k <= 4; k++) {
          for (const s of [from - k * far, to + k * far]) if (s > lowest && s < highest) scrolls.add(lowest + Math.round((s - lowest) / step) * step);
        }
        frames = [...scrolls]
          .map((s) => ({ offset: progress(s, range), by: snap(origin[side] - s, slide(s)) }))
          .sort((a, b) => a.offset - b.offset)
          .map(({ offset, by }, k, all) => {
            /*
             * Between keyframes the layer goes a whole pixel of the screen at a
             * time, never a part of one, as onPixels puts it: put a part of a
             * pixel off, the tiles are smeared. Each keyframe is on a whole
             * pixel at its own scroll, and the scrolls sampled are whole pixels
             * apart, so they are a whole number of pixels apart too, and as
             * many steps as that keeps the layer on them.
             */
            const pixels = k + 1 < all.length ? Math.round(Math.abs(all[k + 1].by - by) * ratio) : 0;
            return { offset: Math.min(1, Math.max(0, offset)), ...frame(by), ...(pixels > 0 ? { easing: `steps(${pixels}, jump-end)` } : {}) };
          });
      }
      for (const animations of slider.moved.values()) (animations[index].effect as KeyframeEffect).setKeyframes(frames);
      if (slider.ruler) {
        /*
         * The ruler's strip goes down with the layer; across, it goes as the
         * box scrolls, a pixel for a pixel, to stay at its right-hand edge:
         * from one end of the scroll to the other, all in a line.
         */
        const keyframes =
          name === "down"
            ? frames
            : [lowest, highest]
                .map((at) => ({ offset: highest - lowest > 1 ? progress(at, range) : 0, translate: `${this.rulerAt(at)}px 0px` }))
                .sort((a, b) => a.offset - b.offset);
        (slider.ruler[name].effect as KeyframeEffect).setKeyframes(keyframes);
      }
      slider.made[name] = { key, from, to, easing };
    }
  }

  /**
   * Where a stitch's cell is on what floats over the tiles: where it is on
   * the sheet less how far the layer is put along, which the float is put
   * along too.
   */
  placeAfloat(id: number): { x: number; y: number } | undefined {
    const at = this.place(id);
    return at && { x: at.x - this.drawn.x, y: at.y - this.drawn.y };
  }

  /** How far what floats over the tiles is put along the sheet now. */
  afloatShift(): { x: number; y: number } {
    return this.drawn;
  }

  /** The outline round the stitch to be worked next, on the layer with the tiles: followed, or only marked. None while a stitch is to be put on hold, which its bracket marks. */
  private placeNext(content: TileContent) {
    const next = content.follow ?? content.mark;
    const at = next === undefined || content.holding !== undefined ? undefined : this.placeOnLayer(next);
    this.next.hidden = !at;
    if (!at) return;
    const style = this.next.style;
    style.left = `${at.x + content.margin - 1}px`;
    style.top = `${at.y - 1}px`;
    style.width = `${at.width + 2}px`;
    style.height = `${at.height + 2}px`;
  }

  /**
   * Where across the sheet the ruler's strip goes, slid with the box's
   * scroll by the browser (see slideWithScroll), with the box scrolled
   * `left` along: its right-hand edge at the box's, inside its padding. At
   * the chart's own right-hand edge, the strip is the gutter.
   */
  private rulerAt(left: number): number {
    const box = this.scroller;
    if (this.rulerPad === undefined) this.rulerPad = parseFloat(getComputedStyle(box).paddingRight) || 0;
    return left - this.sheet.offsetLeft + box.clientWidth - this.rulerPad - gutter(this.content!.cell);
  }

  /** Whether the round numbers are put in the ruler, and not painted: not where the gutter has strips of its own, painted with the numbers as before. */
  private rulered(content: TileContent): boolean {
    return !!this.ruler && !content.overlay?.strips?.length;
  }

  /**
   * The round numbers put in the ruler, each beside its row as the rows are
   * drawn now. Painted beside column 1, they were out of sight but for a
   * round's first stitches: scrolled along a round, or up the chart to see
   * what is coming, which round was which could not be seen. The ruler is
   * as wide as the gutter, and at the chart's right-hand edge it is the
   * gutter, each number where it was painted; anywhere else, it is pinned to
   * the box's edge (see .chart-ruler), each number on a tag of the chart's
   * paper. Put again only when the rows or the cell size change, or the
   * chart: as rows ease, every frame, the layer's own shift down carrying
   * it otherwise (see slideWithScroll).
   */
  private placeRuler(content: TileContent) {
    const ruler = this.ruler;
    if (!ruler) return;
    const on = this.rulered(content);
    const { cell, scene } = content;
    const places = this.rows.places;
    const strip = ruler.parentElement;
    const was = this.rulerFor;
    if (was && was.on === on && was.places === places && was.cell === cell && was.scene === scene) return;
    this.rulerFor = { on, places, cell, scene };
    if (strip) {
      strip.hidden = !on;
      if (was?.cell !== cell) {
        strip.style.setProperty("--ruler-width", `${gutter(cell)}px`);
        strip.style.setProperty("--ruler-inset", `${numberInset(cell)}px`);
        strip.style.setProperty("--ruler-size", `${numberSize(cell)}px`);
      }
    }
    const rows = on ? roundNumbers(scene, cell, places.start, places.size) : [];
    const kept = new Set(rows);
    for (const [row, label] of this.rulerLabels) {
      if (kept.has(row)) continue;
      label.remove();
      this.rulerLabels.delete(row);
    }
    for (const row of rows) {
      let label = this.rulerLabels.get(row);
      if (!label) {
        label = document.createElement("span");
        label.textContent = String(row);
        ruler.appendChild(label);
        this.rulerLabels.set(row, label);
      }
      // Moved, not laid out again: the middle of its row.
      label.style.translate = `0px ${places.start[row] + places.size[row] / 2}px`;
    }
  }

  /**
   * The round numbers shown only while the box is at rest: put away the
   * moment it moves, and shown again once it has come to rest (see
   * .chart-ruler[data-still]). Moving, they never moved as the chart did:
   * held at the box's edge, the stitches slid past under them along a
   * round, and flung up the chart at a slant, they went straight up while
   * the chart went up and across - one more thing moving, out of step with
   * the chart, and enough to feel sick at. Nor while the view is new, and
   * the box yet to be sent to the stitch, so that they come in once, where
   * it goes.
   */
  private stillRuler(time: number) {
    const strip = this.ruler?.parentElement;
    if (!strip) return;
    clearTimeout(this.rulerLook);
    const easing = this.columns.moving || this.rows.moving;
    const since = time - Math.max(this.movedAt, this.madeAt);
    const still = !this.touching && !easing && since >= settling;
    if (strip.dataset.still !== String(still)) strip.dataset.still = String(still);
    // Looked at again once the box has had time to come to rest: lines easing look again next frame, and a finger still down as it lifts.
    if (!still && !easing && !this.touching) this.rulerLook = window.setTimeout(() => this.schedule(), settling - since + 16);
  }

  /**
   * Whether the stitch being followed has been left out of sight - scrolled
   * away from, or zoomed away from, to look along the chart - and which way
   * it is: see onAway. Only while the box is at rest, so that a scroll on
   * its way somewhere, or one passing the stitch by, never says so, and the
   * way back is not one more thing moving over the chart: the box moving,
   * it is not away, and once it has come to rest it is again. Nor while the
   * box is being sent to the stitch, which brings it back. In sight again,
   * or the box sent to it, that is said at once.
   */
  private lookForFollow(time: number) {
    const follow = this.content?.follow;
    clearTimeout(this.awayLook);
    if (!this.onAway) {
      this.away = undefined;
      return;
    }
    if (follow === undefined || this.glide || this.followShowing()) return this.tellAway(undefined);
    const since = time - Math.max(this.movedAt, this.madeAt);
    const moving = this.columns.moving || this.rows.moving || since < settling;
    if (moving) this.tellAway(undefined);
    if (moving || this.touching) {
      // Looked at again once the box has had time to come to rest; a finger still down looks again itself when it lifts.
      if (!this.touching) this.awayLook = window.setTimeout(() => this.schedule(), Math.max(settling - since, 0) + 16);
      return;
    }
    const { scene } = this.content!;
    const column = scene.columnOf[follow];
    const row = scene.rowOf[follow];
    if (!row) return this.tellAway(undefined);
    // From the middle of the box to the middle of the stitch's cell, or where it would open, closed up.
    const view = this.showing();
    const x = this.columns.places.start[column] + this.columns.places.size[column] / 2 - (view.x + view.width / 2);
    const y = this.rows.places.start[row] + this.rows.places.size[row] / 2 - (view.y + view.height / 2);
    const eighth = Math.round(Math.atan2(y, x) / (Math.PI / 4));
    this.tellAway((((eighth * 45) % 360) + 360) % 360);
  }

  private tellAway(towards: number | undefined) {
    if (towards === this.away) return;
    this.away = towards;
    this.onAway?.(towards);
  }

  /** Where a stitch's cell is drawn, from the chart's own top left: nowhere while its column or row is closed up. */
  private placeOnLayer(id: number) {
    const content = this.content;
    if (!content) return undefined;
    const { scene } = content;
    const row = scene.rowOf[id];
    if (!row) return undefined;
    const column = scene.columnOf[id];
    const width = this.columns.places.size[column];
    const height = this.rows.places.size[row];
    if (width <= 0 || height <= 0) return undefined;
    return { x: this.columns.places.start[column], y: this.rows.places.start[row], width, height };
  }

  /**
   * For the scroll harness: how many of the tiles taken to show the chart as
   * it is now do not - each painted afresh on a spare canvas and the two
   * compared. None should: a tile left as it was is one no line before it
   * moved for.
   *
   * What a stale tile shows is the chart as it was: whole cells in another
   * colour, or another cell where one should be. So a tile is wrong where a
   * square two pixels a side differs throughout - never where only the
   * edges of its letters do, as they may between a canvas drawn on the
   * screen and one drawn aside: on a Mac the round numbers are drawn a
   * shade bolder on the one than the other, the chart the same.
   */
  audit(): { tiles: number; wrong: number; which: string[] } {
    const content = this.content;
    if (!content) return { tiles: 0, wrong: 0, which: [] };
    const state = this.stateFor(content);
    const spare = document.createElement("canvas");
    const side = Math.max(4, Math.round(this.ratio * 2));
    let tiles = 0;
    let wrong = 0;
    const which: string[] = [];
    for (const tile of this.tiles.values()) {
      if (tile.painted !== this.version || tile.part) continue;
      tiles++;
      const { width, height } = tile.canvas;
      spare.width = width;
      spare.height = height;
      const ctx = spare.getContext("2d", { alpha: false });
      const own = tile.canvas.getContext("2d", { alpha: false });
      if (!ctx || !own) continue;
      ctx.setTransform(this.ratio, 0, 0, this.ratio, -tile.x * this.ratio, -tile.y * this.ratio);
      paintRegion(ctx, { x: tile.x, y: tile.y, width: tileSize, height: tileSize }, content.scene, state);
      const a = own.getImageData(0, 0, width, height).data;
      const b = ctx.getImageData(0, 0, width, height).data;
      const differs = (x: number, y: number) => {
        const k = (y * width + x) * 4;
        return Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 24;
      };
      const throughout = (x: number, y: number) => {
        for (let dy = 0; dy < side; dy++) for (let dx = 0; dx < side; dx++) if (!differs(x + dx, y + dy)) return false;
        return true;
      };
      search: for (let y = 0; y + side <= height; y += side) {
        for (let x = 0; x + side <= width; x += side) {
          if (differs(x, y) && throughout(x, y)) {
            wrong++;
            which.push(tile.key);
            break search;
          }
        }
      }
    }
    spare.width = spare.height = 0;
    return { tiles, wrong, which };
  }

  /** A stitch's cell on the sheet, as drawn now: nowhere while its column or row is closed up. For the scroll harness. */
  cellOnSheet(id: number): { x: number; y: number; width: number; height: number } | undefined {
    const at = this.placeOnLayer(id);
    return at && { ...at, x: at.x + this.columns.shift, y: at.y + this.rows.shift };
  }

  /** Where a stitch's cell is on the sheet, as the chart is drawn now. */
  place(id: number): { x: number; y: number } | undefined {
    const content = this.content;
    if (!content) return undefined;
    const { scene } = content;
    const row = scene.rowOf[id];
    if (!row) return undefined;
    return { x: this.columns.at(scene.columnOf[id]), y: this.rows.at(row) };
  }

  /**
   * Glide the stitch `id` to `within` the box, from its top left - or put it
   * there at once, not `smooth`: the place dragged, frame by frame, by some
   * of how far the stitch has yet to go on screen, with the lines as they are
   * that frame - so what opens on the way is taken in as it opens - and the
   * box's scroll sent after it as far as the sheet lets it go, the layer
   * making up the rest until the sheet takes the chart's size, at rest (see
   * fitSheet). It is the place that is sent, never the scroll: sent by the
   * box's scroll, columns opening on the way between the place and the
   * chart's right-hand edge carried that edge past the end of the sheet,
   * where the scroll could not follow until rest, and the stitch came to
   * rest as far short of where it goes.
   *
   * Further than a box and a half off, it is put a box short at once - the
   * lines laid out as they show there, and the box scrolled there - and
   * glides in from there. The end of a round is the far side of the chart
   * from the next round's beginning, and gliding there swept the whole chart
   * past - every frame of it a strip not seen before, to paint: across a
   * yoke, frames of up to a tenth of a second on a slow phone, for a blur no
   * one could read on its way. And it is put there in the frame after the
   * one the tap is seen in: what it goes to is all to be painted, a frame's
   * work and more on a slow phone, and whatever else the tap that sent it
   * changed - the knitting panel's next instruction - is shown first, so the
   * tap is seen to have been taken at once.
   *
   * Sent again to the same stitch on the way, it goes on as it was going;
   * sent on to another, it keeps the speed it had. Any scroll of the
   * knitter's own - a finger, a wheel, a key - stops it at once where it is.
   */
  glideTo(id: number, within: { x: number; y: number }, smooth = true) {
    const content = this.content;
    if (!content || !content.scene.rowOf[id]) return;
    const { scene } = content;
    // Down the box, where it goes is counted from the sheet's own top: the box's padding below its own.
    const inBox = { x: within.x, y: within.y + this.sheet.offsetTop };
    if (smooth && this.glide?.id === id) {
      // On its way there already, and sent again - the box another size, for the panel below it: it goes on from where it has got to, as fast as it was going, to where the stitch now goes.
      this.glide.inBox = inBox;
      return;
    }
    const now = performance.now();
    /*
     * On its way to another stitch - the knitting gone on a stitch before
     * the box has caught up - it goes on from where it has got to, as fast
     * as the box was going and for as long as it had left: set off again
     * from a standstill at every stitch, it went in fits and starts. A
     * stitch gliding in the box goes the other way from the box under it.
     */
    const going = smooth ? this.glide : undefined;
    const speed = going ? { x: going.anchor.x === undefined ? going.speed.x : -going.speed.x, y: going.anchor.y === undefined ? going.speed.y : -going.speed.y } : { x: 0, y: 0 };
    this.stopGlide();
    this.pin = undefined;
    this.stillFor = undefined;
    if (!this.placed || this.placed.scene !== scene) this.settlePlace();
    const point = this.pointOf(id);
    if (!smooth) {
      this.putInBox(point, inBox);
      return;
    }
    const away = this.awayFrom(point, inBox);
    const wait = this.farOff(away) ? 2 : 0;
    const time = going && !going.wait ? Math.max(glideLeast, going.time - (now - going.start)) : glideTime(Math.hypot(away.x, away.y));
    this.glide = { id, inBox, speed, anchor: {}, start: now, time, last: now, frame: 0, wait, owed: { x: 0, y: 0 } };
    // Said on the box while it glides: for the scroll harness, and anything else that would know.
    this.scroller.dataset.gliding = "";
    if (wait) this.glide.frame = requestAnimationFrame(this.glideFrame);
    else this.glideFrame(now);
  }

  /** The stitch `id` as a point of the chart: the corner of its cell that places are counted from. */
  private pointOf(id: number): Place {
    const { scene } = this.content!;
    return { column: { line: scene.columnOf[id], part: 0 }, row: { line: scene.rowOf[id], part: 0 } };
  }

  /** The box put at once where a point of the chart stands `inBox` (see putPlace), and scrolled there. */
  private putInBox(point: Place, inBox: { x: number; y: number }) {
    const at = this.putPlace(point, inBox);
    this.scroller.scrollLeft = this.sheet.offsetLeft + at.x - inBox.x;
    this.scroller.scrollTop = this.sheet.offsetTop + at.y - inBox.y;
  }

  /** Whether the box has further to go, either way, than a glide goes all the way: see glideTo. */
  private farOff(away: { x: number; y: number }): boolean {
    const box = this.placed?.box ?? this.placeBox();
    return Math.abs(away.x) > box.across.size * glideFarOff || Math.abs(away.y) > box.down.size * glideFarOff;
  }

  /**
   * A glide setting off from afar: the box put, at once, a box short of
   * where the point goes each way it is far off, and where it goes the
   * other way - with everything in the box changed for the one, nothing is
   * left on screen for the other to be seen moving against. Left where it
   * was that way, to glide the rest, a round's first stitch came in a row
   * low for every round ended before the box had caught up with the last,
   * and the box was that many rows behind by the time it was let finish.
   * Says how far it then has to go.
   */
  private setOff(point: Place, inBox: { x: number; y: number }): { x: number; y: number } {
    const away = this.awayFrom(point, inBox);
    if (!this.farOff(away)) return away;
    const box = this.placed?.box ?? this.placeBox();
    const spot = (far: number, size: number, goes: number) => (Math.abs(far) > size * glideFarOff ? goes + Math.sign(far) * size : goes);
    this.putInBox(point, { x: spot(away.x, box.across.size, inBox.x), y: spot(away.y, box.down.size, inBox.y) });
    return this.awayFrom(point, inBox);
  }

  /** How far the box has yet to go, across and down, for a point of the chart to stand `inBox` - or as near there as the box can be put - with the lines as they are drawn now. */
  private awayFrom(point: Place, inBox: { x: number; y: number }): { x: number; y: number } {
    const box = this.placed?.box ?? this.placeBox();
    const view = this.showing();
    const to = (places: Places, at: Along, span: Span, inAt: number, from: number) => {
      const furthest = places.start[0] + span.far - span.size;
      if (furthest <= 2 - span.near) return 0;
      return Math.min(furthest, Math.max(-span.near, coordOf(places, at, span) - inAt)) - from;
    };
    return { x: to(this.columns.places, point.column, box.across, inBox.x, view.x), y: to(this.rows.places, point.row, box.down, inBox.y, view.y) };
  }

  /** A frame of a glide: see glideTo. */
  private readonly glideFrame = (now: number) => {
    const glide = this.glide;
    if (!glide || !this.content) return;
    if (glide.wait) {
      if (--glide.wait > 0) {
        glide.frame = requestAnimationFrame(this.glideFrame);
        return;
      }
      if (!this.placed) return this.stopGlide();
      const left = this.setOff(this.pointOf(glide.id), glide.inBox);
      // From a standstill there, however it was going before.
      glide.speed = { x: 0, y: 0 };
      glide.start = glide.last = now;
      glide.time = glideTime(Math.hypot(left.x, left.y));
    }
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    this.movedAt = performance.now();
    // The lines brought up to date with the place first, and the place then dragged on for them as they are.
    this.update();
    const placed = this.placed;
    if (!placed?.box) return this.stopGlide();
    const point = this.pointOf(glide.id);
    const away = this.awayFrom(point, glide.inBox);
    const dt = Math.max(0, now - glide.last);
    glide.last = now;
    const left = Math.max(glideLeast, glide.time - (now - glide.start));
    const view = this.showing();
    const by = { x: 0, y: 0 };
    let there = true;
    for (const [axis, places, at, span, size] of [
      ["x", this.columns.places, point.column, placed.box.across, view.width],
      ["y", this.rows.places, point.row, placed.box.down, view.height],
    ] as const) {
      /*
       * Out of the box this way, the box is carried towards where the stitch
       * goes. In it, the stitch is: it glides to its place, as fast as it
       * was coming, and each frame the place is dragged by however far the
       * stitch is drawn from where it has got to - so that what opens and
       * closes on the way moves what is round the stitch, and the stitch
       * goes straight there. Never back out: once in, it is what glides.
       */
      const drawn = coordOf(places, at, span) - view[axis];
      if (glide.anchor[axis] === undefined && drawn > -placed.box.cell && drawn < size) {
        glide.anchor[axis] = drawn;
        glide.speed[axis] = -glide.speed[axis];
      }
      const anchor = glide.anchor[axis];
      if (anchor !== undefined) {
        // Where it goes, as near as the box can be put: where it is drawn, less how far the box has yet to go.
        const goes = drawn - away[axis];
        const [moved, speed] = hermite(0, glide.speed[axis], goes - anchor, left, dt);
        glide.speed[axis] = speed;
        glide.anchor[axis] = anchor + moved;
        by[axis] = drawn - (anchor + moved);
        if (Math.abs(goes - anchor - moved) > 0.5 || Math.abs(speed) > 0.01) there = false;
        continue;
      }
      const [moved, speed] = hermite(0, glide.speed[axis], away[axis], left, dt);
      glide.speed[axis] = speed;
      by[axis] = moved;
      if (Math.abs(away[axis] - moved) > 0.5 || Math.abs(speed) > 0.01) there = false;
    }
    if (by.x !== 0 || by.y !== 0) placed.at = dragged(placed.chart, placed.box, placed.at, by.x, by.y);
    /*
     * And the box's scroll as far as the place was dragged, so that the
     * scrollbars say where the box is on its way, and a glide stopped part
     * way leaves the box where its scroll says. What the scroll does not
     * take - held at the sheet's end, or the part of a pixel it is not set
     * by - the layer makes up (see slideFor), and the scroll is owed,
     * to take when it can. Only as far as the place was dragged, never by
     * what the layer is moved for: while lines ease open the sheet is ahead
     * of them, the layer moved to make up for it, and the scroll sent after
     * that wandered along the sheet with nothing on screen moving. The
     * place is said to be at the scroll set, or it would be dragged on by
     * it.
     */
    const owed = glide.owed;
    owed.x += by.x;
    owed.y += by.y;
    if (Math.abs(owed.x) >= 0.5 || Math.abs(owed.y) >= 0.5) {
      const was = this.scrolledTo();
      if (Math.abs(owed.x) >= 0.5) this.scroller.scrollLeft = was.left + owed.x;
      if (Math.abs(owed.y) >= 0.5) this.scroller.scrollTop = was.top + owed.y;
      const set = this.scrolledTo();
      owed.x -= set.left - was.left;
      owed.y -= set.top - was.top;
      placed.scroll = set;
    }
    this.columns.follow();
    this.rows.follow();
    const [px, py] = this.onPixels(this.columns.shift, this.rows.shift);
    this.shiftLayer(px, py);
    this.onMove?.(true);
    // There, and the lines come to rest, which may yet carry the stitch on; or, whatever happens, a few seconds on.
    if ((there && !this.columns.moving && !this.rows.moving) || now - glide.start >= glide.time + 3000) {
      this.stopGlide();
      this.schedule();
    } else glide.frame = requestAnimationFrame(this.glideFrame);
  };

  /** Stop gliding where the box is. */
  stopGlide() {
    const glide = this.glide;
    if (!glide) return;
    cancelAnimationFrame(glide.frame);
    this.glide = undefined;
    delete this.scroller.dataset.gliding;
  }

  /** The stitch at a point on screen, if any. */
  stitchAt(clientX: number, clientY: number): number | undefined {
    const content = this.content;
    if (!content) return undefined;
    const { scene } = content;
    const box = this.layer.getBoundingClientRect();
    const x = clientX - box.left - content.margin;
    const y = clientY - box.top;
    const row = this.rowAt(y);
    if (row === undefined) return undefined;
    const { start, column, id } = scene.index;
    const { start: left, size: width } = this.columns.places;
    // Along a row the columns run leftwards: find the first stitch whose right edge is left of the point.
    let low = start[row];
    let high = start[row + 1];
    while (low < high) {
      const k = (low + high) >> 1;
      if (left[column[k]] + width[column[k]] <= x) high = k;
      else low = k + 1;
    }
    const k = low - 1;
    if (k < start[row] || width[column[k]] <= 0 || x < left[column[k]]) return undefined;
    return id[k];
  }

  /** The row drawn across a point `y` down the chart, if any. */
  private rowAt(y: number): number | undefined {
    const rows = this.content!.scene.layout.rows;
    const { start, size } = this.rows.places;
    // Rows rise as their number does, so their tops fall: the lowest row whose top is above the point.
    let low = 1;
    let high = rows + 1;
    while (low < high) {
      const row = (low + high) >> 1;
      if (start[row] <= y) high = row;
      else low = row + 1;
    }
    return low <= rows && size[low] > 0 && y < start[low] + size[low] ? low : undefined;
  }

  /**
   * After a zoom, where on the sheet the point zoomed about has got to: a
   * point `x` across and `y` down the sheet before it, which is to be put back
   * at `screenX`, `screenY` on screen. Its place is worked out from the column
   * and row it was in, not scaled, and the box put there at once (see
   * putPlace): the lines it shows from there laid out, and nothing held -
   * what opens and closes after does so about the place.
   */
  zoomedTo(x: number, y: number, screenX: number, screenY: number): { x: number; y: number } | undefined {
    const content = this.content;
    const before = this.before;
    if (!content || !before) return undefined;
    const { cell, scene } = content;
    const ratio = cell / before.cell;
    const column = lineAt(before.columns, scene.layout.columns, x - before.x, cell, ratio);
    const row = lineAt(before.rows, scene.layout.rows, y - before.y, cell, ratio);
    this.stopGlide();
    this.movedAt = performance.now();
    // Where in the box the point will be, and so what of the chart the box will show.
    const box = this.scroller.getBoundingClientRect();
    const inBox = { x: screenX - box.left - this.scroller.clientLeft, y: screenY - box.top - this.scroller.clientTop };
    const spans = this.placeBox();
    // The line the point was in, and how far across it: past an edge of the chart, in the room the box has there.
    const along = (found: { line: number; offset: number }, lines: number, span: Span): Along =>
      found.line < 1
        ? { line: 0, part: span.far > 0 ? Math.min(1, Math.max(0, found.offset / span.far)) : 0 }
        : found.line > lines
          ? { line: lines + 1, part: span.near > 0 ? Math.min(1, Math.max(0, 1 + found.offset / span.near)) : 1 }
          : { line: found.line, part: Math.min(1, Math.max(0, found.offset / cell)) };
    return this.putPlace({ column: along(column, scene.layout.columns, spans.across), row: along(row, scene.layout.rows, spans.down) }, inBox);
  }

  private canvas(): HTMLCanvasElement {
    const reused = this.spare.pop();
    if (reused) return reused;
    const canvas = document.createElement("canvas");
    canvas.style.width = `${tileSize}px`;
    canvas.style.height = `${tileSize}px`;
    // Put on the layer once painted: see paint.
    return canvas;
  }

  /**
   * Paint a tile, or only `part` of it. A tile is put in its place only once
   * first painted, and then whole: until then its canvas shows whatever it
   * last showed - another tile's square, the chart a while ago, or black -
   * and Safari keeps the pictures of the tiles near the box ready (see
   * `.chart-tiles-keep`), which a fling carries into view before the page
   * paints them. Flung up the yoke in the iOS Simulator, a strip of rows from
   * the foot of the box flashed at its top, there and past the chart's edge.
   */
  private paint(tile: Tile, content: TileContent, state: PaintState, part?: Rect) {
    const began = performance.now();
    if (!tile.placed) part = undefined;
    const side = Math.round(tileSize * this.ratio);
    if (tile.canvas.width !== side) {
      tile.canvas.width = side;
      tile.canvas.height = side;
    }
    const ctx = tile.canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    ctx.setTransform(this.ratio, 0, 0, this.ratio, -tile.x * this.ratio, -tile.y * this.ratio);
    const region = part
      ? { x: part.x0, y: part.y0, width: part.x1 - part.x0, height: part.y1 - part.y0 }
      : { x: tile.x, y: tile.y, width: tileSize, height: tileSize };
    if (region.width <= 0 || region.height <= 0) return;
    paintRegion(ctx, region, content.scene, state);
    tile.painted = this.version;
    tile.again = false;
    tile.part = part;
    if (!tile.placed) {
      tile.canvas.style.left = `${tile.tx * tileSize}px`;
      tile.canvas.style.top = `${tile.y}px`;
      (this.keepingTiles === "off" ? this.layer : this.hot).appendChild(tile.canvas);
      tile.placed = true;
    }
    this.paints++;
    this.paintTime += performance.now() - began;
  }

  private release(tile: Tile) {
    this.tiles.delete(tile.key);
    // Off the page, where it is no layer at all, until it is wanted again.
    tile.canvas.remove();
    this.spare.push(tile.canvas);
  }

  /**
   * How much of the strip a tile wide just past the box, on the side it is
   * going, is painted: what the next moment's scrolling shows. Across, if it
   * is going across, else down; nothing, at rest.
   */
  private paintedAhead(): number | undefined {
    const { heading } = this;
    const axis = heading.x ? "x" : heading.y ? "y" : undefined;
    if (!axis) return undefined;
    const view = this.showing();
    const strip: Rect =
      axis === "x"
        ? heading.x < 0
          ? { x0: view.x - tileSize, y0: view.y, x1: view.x, y1: view.y + view.height }
          : { x0: view.x + view.width, y0: view.y, x1: view.x + view.width + tileSize, y1: view.y + view.height }
        : heading.y < 0
          ? { x0: view.x, y0: view.y - tileSize, x1: view.x + view.width, y1: view.y }
          : { x0: view.x, y0: view.y + view.height, x1: view.x + view.width, y1: view.y + view.height + tileSize };
    const area = (r: Rect) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
    let got = 0;
    for (const tile of this.tiles.values()) {
      if (tile.painted !== this.version) continue;
      const whole = { x0: tile.x, y0: tile.y, x1: tile.x + tileSize, y1: tile.y + tileSize };
      const done = tile.part ?? whole;
      got += area({ x0: Math.max(strip.x0, whole.x0, done.x0), y0: Math.max(strip.y0, whole.y0, done.y0), x1: Math.min(strip.x1, whole.x1, done.x1), y1: Math.min(strip.y1, whole.y1, done.y1) });
    }
    return area(strip) > 0 ? got / area(strip) : undefined;
  }

  /** Let go of every canvas: a canvas's memory is only given back once it has no size. */
  destroy() {
    this.hud?.remove();
    const views = registry();
    if (views?.includes(this)) views.splice(views.indexOf(this), 1);
    cancelAnimationFrame(this.frame);
    clearTimeout(this.awayLook);
    clearTimeout(this.rulerLook);
    clearTimeout(this.warming);
    // Whatever shows the way back is told there is none, rather than left showing it for a view that is gone.
    this.tellAway(undefined);
    this.scroller.removeEventListener("scroll", this.onScroll);
    this.scroller.removeEventListener("wheel", this.onScroll);
    this.scroller.removeEventListener("touchstart", this.onTouch);
    this.scroller.removeEventListener("touchend", this.onTouch);
    this.scroller.removeEventListener("touchcancel", this.onTouch);
    for (const event of ["touchstart", "wheel", "pointerdown", "keydown"]) this.scroller.removeEventListener(event, this.onOwnInput);
    this.stopGlide();
    this.offModes();
    this.watch?.disconnect();
    for (const canvas of [...this.spare, ...[...this.tiles.values()].map((tile) => tile.canvas)]) {
      canvas.width = 0;
      canvas.height = 0;
      canvas.remove();
    }
    this.layer.remove();
    // The ruler is the page's, and may be given to the next view: its numbers are this one's.
    for (const label of this.rulerLabels.values()) label.remove();
    this.rulerLabels.clear();
    if (this.slider?.ruler) {
      this.slider.ruler.across.cancel();
      this.slider.ruler.down.cancel();
      this.slider.ruler.strip.parentElement?.classList.remove("chart-ruler-slid");
    }
    this.tiles.clear();
    this.spare = [];
  }
}

/**
 * A few lines over the chart, from `hud` in the address, for a phone's screen
 * recording to show what the page itself does as it scrolls - which the
 * recording otherwise doesn't: the frames the page gets a second and the
 * longest gap between them, the tiles it paints and how long they take, how
 * fast it takes the box to be going and how far past it it paints, and how
 * much of the next tile's width past the box is painted already.
 */
class Hud {
  private readonly element = document.createElement("div");
  private frames: { time: number; paints: number; paintTime: number }[] = [];
  private shown = 0;

  constructor() {
    const style = this.element.style;
    style.cssText =
      "position:fixed;left:4px;top:calc(env(safe-area-inset-top,0px) + 4px);z-index:2147483647;pointer-events:none;" +
      "font:11px/1.3 ui-monospace,Menlo,monospace;color:#fff;background:rgba(0,0,0,.72);padding:3px 5px;border-radius:4px;white-space:pre";
    document.body.appendChild(this.element);
  }

  frame(time: number, paints: number, paintTime: number, heading: { x: number; y: number; speed: { x: number; y: number } }, past: Rect, ahead: number | undefined) {
    this.frames.push({ time, paints, paintTime });
    while (this.frames.length > 1 && time - this.frames[0].time > 1000) this.frames.shift();
    // A few times a second: what it shows is read off a recording, frame by frame.
    if (time - this.shown < 50) return;
    this.shown = time;
    const first = this.frames[0];
    const span = Math.max(1, time - first.time);
    let gap = 0;
    for (let k = 1; k < this.frames.length; k++) gap = Math.max(gap, this.frames[k].time - this.frames[k - 1].time);
    const round = (n: number) => Math.round(n);
    this.element.textContent = [
      `page ${round(((this.frames.length - 1) * 1000) / span)} fps  gap ${round(gap)} ms`,
      `paint ${paints - first.paints} tiles ${round(paintTime - first.paintTime)} ms /s`,
      `speed ${heading.speed.x.toFixed(1)},${heading.speed.y.toFixed(1)} px/ms  past ${round(past.x0)}|${round(past.x1)} ${round(past.y0)}|${round(past.y1)}`,
      `ahead painted ${ahead === undefined ? "-" : `${round(ahead * 100)}%`}`,
      `keep ${scrollModes.keep}`,
    ].join("\n");
  }

  remove() {
    this.element.remove();
  }
}
