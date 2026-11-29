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
import { type ColumnMap, LiveColumns, type RowMap, everyColumn, everyRow, mapOf, rowsWithin } from "./column-window";
import type { Palette } from "../../reading/palette";
import { type Course, type Places, absorb, blockNear, boxAt, middleLine, placeOf, scrollFor, universalOf } from "./scroll-model";
import { farOff as glideFarOff, glideTime, hermite, least as glideLeast } from "./glide";
import { onScrollModes, scrollModes, showScrollPanel } from "./scroll-modes";
import { columnPlaces, rowPlaces } from "./line-places";
import { type Along, type Box, type Place, PlaceChart, type Span, boxFor, coordOf, dragged, placeFor, placeUnder } from "./place";
export { type Places, Reach, along, reach } from "./scroll-model";
export { columnPlaces } from "./line-places";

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
 * It also decides where each column goes. Asked to close up, it counts, as
 * the box scrolls, which columns the rows in view need - see column-window,
 * which never closes up a row - and when that changes, lays the columns out
 * again, easing them to their new places rather than jumping.
 *
 * Nothing here writes the box's scroll while it is moving: a phone ignores
 * a scroll set mid-fling, or stops the fling for it, and a smooth scroll set
 * going by the chart is cancelled by one. So the sheet keeps its size while
 * the box moves, and the tiles sit on a layer that slides across it with the
 * box's scroll: a scroll the part so far along the room the sheet gives it
 * shows the chart the same part of the way along, about a pivot that far
 * across the box, however many lines have opened or closed since - see
 * along. A scroll at an end shows that edge of the chart, either way and
 * both ways, so there is no blank sheet past one; the lines either side of
 * the pivot open out from it and close in on it; and where the layer goes
 * depends only on the scroll and the lines showing, never on how they came
 * to show, so nothing creeps. Only the stitch being worked, or one being
 * scrolled to, while on screen, or the point a zoom was about, is held
 * still, the layer moved on by as much - and what is in the middle of the
 * box, as a block of columns opens or closes near it, which the pivot would
 * have shove everything beyond it along at once (see sendColumns): the block
 * opens past the box's edge, which may then be out of reach until rest. Once
 * the box has come to rest, the sheet takes the chart's size, the layer goes
 * back to its corner and the box is scrolled to match, in the same frame, so
 * nothing on screen moves, and every edge is in reach.
 *
 * Or, to try (see scroll-modes): scrolled by place. Then where the box is on
 * the chart is a place kept from frame to frame (see place) and moved by its
 * scroll; rows close up as well as columns; the layer is put where the place
 * says, and between one layout of the lines and the next does not slide at
 * all; and nothing is held but the place. See settlePlace and slideByPlace.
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
  /** Close up the columns no row in view has a stitch in, and the rows no column on screen has. */
  collapse?: boolean;
  /** The stitch to be worked next: outlined, and held still when lines move. */
  follow?: number;
  /**
   * Or, where the chart is looked around and not knitted, the stitch to be
   * worked next only outlined: where the knitting has got to, said on the
   * chart, but nothing held still for it and nothing scrolled to it.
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

/** A length in whole pixels, as the sheet is sized (see TileView.size); and how much that adds to it. */
const whole = (length: number) => Math.ceil(length - 1e-6);
const roundedUp = (length: number) => Math.max(0, whole(length) - length);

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

/**
 * Whether lines the pivot is measured along, laid out `ref`, can stay so
 * once the lines laid out `rest` are those the sheet has the size of: where
 * they differ by no more than the length `size` of the box, at `cell` a
 * line, and only a line or a few at a time - as a round of decreases or
 * make-ones closes or opens them.
 *
 * Measured along the lines as the sheet last had them, every rest would move
 * the pivot a little, and a round up into a hat's crown and back down, its
 * decreases closing columns either side of the box at once, left the chart
 * a pixel or two further across each time. Measured along the same lines
 * there and back, the pivot found again is the one it was, and the box comes
 * back to the pixel. But a block of lines closed up there and open now - a
 * sleeve's, opened by its rounds coming into view - would stand at its full
 * length rather than at a point, which the box moves past at once: what of
 * it opens either side would swing over a pixel of scroll. A line or two on
 * its own is shared out as evenly as ever. So the lines measured along move
 * on with the sheet once a block, or more than a box of lines, has changed.
 * Anywhere along the chart, not only round the box: where the lines were
 * measured along is where the pivot is, and lines changed well away from
 * the box move it there, so that lines off screen would count as round the
 * pivot, and opening, move what is on it. Either way nothing moves for it:
 * at rest, the lines are those the sheet has the size of, and laid out so
 * they reach just as far before the pivot, whatever it is measured along.
 */
export const keepsRef = (ref: Places, rest: Places, size: number, cell: number) => {
  let differs = 0;
  let run = 0;
  for (let line = 1; line < rest.size.length - 1; line++) {
    if (ref.size[line] > 0 === rest.size[line] > 0) {
      run = 0;
      continue;
    }
    differs += cell;
    run++;
    if (run > blockOf || differs > size) return false;
  }
  return true;
};

/** More lines than this side by side, closed one way and open the other, are a block: see keepsRef. */
const blockOf = 3;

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
 * drawn now, where they are going, and how far the layer is moved along it.
 * The layer slides with the box's scroll, so that the box shows the chart
 * from edge to edge whatever lines have opened or closed since the sheet
 * last took the chart's size (see along, and `slide`), and is moved on from
 * there by `held`, to hold a line still when one is held.
 */
class Axis {
  places: Places;
  /** Where the lines are going, and where the layer will be when they get there. */
  target: Places;
  /** The lines the sheet was last given the size of. */
  rest: Places;
  /** And those where the pivot is measured along: see keepsRef. */
  ref: Places;
  shift = 0;
  targetShift = 0;
  /** How far the layer is moved on from where the scroll puts it, now and once the lines arrive. */
  held = 0;
  targetHeld = 0;
  /** Where the box's scroll puts the layer, with lines laid out so: nowhere but the sheet's edge until told. */
  slide: (places: Places) => number = () => 0;
  /** While easing: when it began, and where the lines and what is held were then, and how fast they were going. */
  private ease?: { start: number; from: Places; speed: Places; held: number; heldSpeed: number };
  /** How fast each line, and what is held, was going at the last frame, in pixels a millisecond: nothing at rest. */
  private speed?: { lines: Places; held: number };
  /** The line held still while the lines ease, and where on the sheet: see retarget. */
  private kept?: { line: number; at: number };

  constructor(places: Places) {
    this.places = this.target = this.rest = this.ref = places;
  }

  /** Laid out afresh, at once, with the layer back at the sheet's edge. */
  reset(places: Places) {
    this.places = this.target = this.rest = this.ref = places;
    this.held = this.targetHeld = 0;
    this.ease = undefined;
    this.speed = undefined;
    this.kept = undefined;
    this.follow();
  }

  /** The layer put where the scroll and what is held put it, for the scroll as it is. */
  follow() {
    this.shift = clean(this.slide(this.places) + this.held);
    this.targetShift = clean(this.slide(this.target) + this.targetHeld);
  }

  /** What is held made up to put the layer at `shift` now, and at `target` once the lines arrive. */
  private hold(shift: number, target: number) {
    const was = this.held;
    this.shift = shift;
    this.targetShift = target;
    this.held = shift - this.slide(this.places);
    this.targetHeld = target - this.slide(this.target);
    if (this.ease) this.ease.held += this.held - was;
  }

  /** Where a line is drawn now, from the sheet's edge. */
  at(line: number) {
    return this.shift + this.places.start[line];
  }

  /** Send the lines to `to`, the layer going where the scroll puts it, holding nothing more than it holds now. */
  send(to: Places) {
    this.target = to;
    this.targetShift = this.slide(to) + this.targetHeld;
    this.kept = undefined;
  }

  /** Or to where it holds `line` where it is drawn now. */
  retarget(to: Places, line: number) {
    this.target = to;
    this.hold(this.shift, this.at(line) - to.start[line]);
    this.kept = { line, at: this.at(line) };
  }

  /**
   * And the layer only as near there as leaves the box, `from` along the
   * sheet and `size` long, inside the chart once the lines arrive, as its
   * scroll will have to at rest: never back past `lowest`, where its scroll
   * is nought, nor on past the chart's far edge, line 0, and the `room` the
   * box scrolls on beyond it.
   */
  keepBox(from: number, size: number, lowest: number, room = 0) {
    const highest = Math.max(lowest, this.target.start[0] + room - size);
    this.limit(from - Math.min(Math.max(from - this.targetShift, lowest), highest));
  }

  /** The layer sent to `target` instead, once the lines arrive. */
  limit(target: number) {
    // Sent on from where it was held, the line eases there with the rest.
    if (Math.abs(target - this.targetShift) > 1e-6) this.kept = undefined;
    this.hold(this.shift, target);
  }

  /**
   * Set off for the target: eased over the next frames from where the lines
   * are now, as fast as they are going, or there at once.
   */
  go(time: number, now: boolean) {
    if (now) {
      this.places = this.target;
      this.held = this.targetHeld;
      this.ease = undefined;
      this.speed = undefined;
      this.kept = undefined;
    } else {
      const lines = this.places.start.length;
      this.ease = {
        start: time - frameTime,
        from: { start: this.places.start.slice(), size: this.places.size.slice() },
        speed: this.speed?.lines ?? { start: new Float64Array(lines), size: new Float64Array(lines) },
        held: this.held,
        heldSpeed: this.speed?.held ?? 0,
      };
    }
    this.follow();
  }

  get moving() {
    return this.ease !== undefined;
  }

  /** What is held made `held`, now and once the lines arrive, the box's scroll having taken the rest of it (see TileView.absorb). */
  absorbed(held: number) {
    this.held = this.targetHeld = held;
    this.follow();
  }

  /**
   * A frame of the easing, or its end at once when `finish`: each line on a
   * cubic from where it was and how fast it was going when the easing began
   * to its place, at rest. What is held eases the same way, so a line held
   * stays where it is all the way.
   */
  step(time: number, finish: boolean) {
    const ease = this.ease!;
    const s = finish ? 1 : Math.min(1, (time - ease.start) / easing);
    if (s >= 1) {
      this.places = this.target;
      this.held = this.targetHeld = this.keeping(this.target) ?? this.targetHeld;
      this.ease = undefined;
      this.speed = undefined;
      this.kept = undefined;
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
    this.held = this.keeping(places) ?? from * ease.held + by * ease.heldSpeed + to * this.targetHeld;
    this.speed = { lines: speed, held: fromNow * ease.held + byNow * ease.heldSpeed + toNow * this.targetHeld };
    this.follow();
  }

  /**
   * What is held, with lines laid out `places`, to keep the line held where
   * it was on the sheet. Eased with the lines instead, it came to rest where
   * the scroll then put the layer, which had moved on meanwhile: the box
   * glided to the stitch and it crept on a few pixels as the lines arrived.
   */
  private keeping(places: Places): number | undefined {
    const kept = this.kept;
    return kept && kept.at - this.slide(places) - places.start[kept.line];
  }

  /** The layer put `shift` along from the sheet's edge, at once, and kept there. */
  anchor(shift: number) {
    this.kept = undefined;
    this.hold(shift, shift);
  }

  /**
   * The sheet's edge moved by `by` under the layer, from where it was when
   * the layer was last put: the layer moved back by as much, so nothing on
   * it moves, whatever the scroll now puts it at.
   */
  offset(by: number) {
    if (this.kept) this.kept.at -= by;
    this.hold(this.shift - by, this.targetShift - by);
  }

  /**
   * At rest: the layer put back at the sheet's edge, and the lines as they
   * are made those the sheet has the size of. Says how far it had moved.
   */
  rebase(keepRef = false): number {
    const shift = this.shift;
    this.rest = this.places;
    if (!keepRef) this.ref = this.places;
    this.held = this.targetHeld = 0;
    this.shift = this.targetShift = 0;
    this.kept = undefined;
    return shift;
  }
}

/**
 * Scrolled by place (see place): the chart as places on it are worked out,
 * the place under the box, and what the box was when the place was last
 * brought up to date with it. See TileView's placed.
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
  /** What is held still: a stitch scrolled to, a zoom's column and row. */
  target?: number;
  /** The stitch to be worked next, outlined. */
  follow?: number;
  point?: { column: number; row: number };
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
  /** How far the box's scroll has been moved in all to take in what was held, nothing on screen moving for it: see TileView.absorb. */
  absorbed: { x: number; y: number };
  /** Scrolled by place (see place): the place under the box. */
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
  private liveColumns?: LiveColumns;
  private columnMap?: ColumnMap;
  /** Every row: rows are never closed up (see column-window). */
  private rowMap?: RowMap;
  /** Where the lines were before the cell size last changed, and at what size, to zoom about. */
  private before?: { columns: Places; rows: Places; x: number; y: number; cell: number };
  /** A stitch to hold still while lines move: one the chart is scrolling to. */
  private target?: number;
  /** Or the stitch being worked as the knitting closed, held still until rest whatever the box is no longer sent to: see show. */
  private stillFor?: number;
  /** Where the box was last sent for the stitch it is going to, and whether it was on screen then: see aimTo. */
  private aimed?: { id: number; inBox: { x: number; y: number }; left: number; top: number; showing: string };
  /** Told where to send the box instead, as the stitch it is going to is found somewhere else: see aimTo. */
  onAim?: (to: { left: number; top: number }) => void;
  /** A column and row to hold still while lines move: those a zoom was about. */
  private point?: { column: number; row: number };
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
  /** How far the box's scroll has been moved in all to take in what was held: for the scroll harness. */
  private absorbedTotal = { x: 0, y: 0 };
  /**
   * The box gliding a stitch into place (see glideTo): the stitch, where in
   * the box it goes, and, each way, the point on the chart opened out that is
   * there now and how fast it is going, in pixels of the screen a
   * millisecond; when it set off, how long it takes, and its last frame.
   */
  private glide?: {
    id: number;
    inBox: { x: number; y: number };
    at: { x: number; y: number };
    speed: { x: number; y: number };
    /** Each way, once the stitch is in the box that way: where in the box it is, gliding to its place (see glideFrame). */
    anchor: { x?: number; y?: number };
    start: number;
    time: number;
    last: number;
    frame: number;
    /** Scrolled by place, setting off from afar: how many frames on it is put a box short of there (see glideByPlace). */
    wait?: number;
    /** Scrolled by place: how far the place has been dragged that the box's scroll has yet to take (see glideFrameByPlace). */
    owed?: { x: number; y: number };
  };
  /** The chart opened out, each way, at the cell size it was made for: see glideTo. */
  private opened?: { cell: number; scene: ChartScene; columns: Places; rows: Places };
  /**
   * Scrolled by place (see place, and scroll-modes): the chart as places on
   * it are worked out; the place under the box; and the box's scroll and its
   * spans when the place was last brought up to date with them - no scroll
   * while the box has been put somewhere by the page, and its scroll is to be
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
   * stitch however the layer slides with the box's scroll (see along).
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
   * Told how far across the stitch being scrolled to has been moved: by
   * keeping the box inside the chart, which comes before holding it still.
   * Wherever the box was sent was worked out from where the stitch was, so it
   * is sent on by as much - or sent again, by nothing, when the sheet grows
   * under a smooth scroll on its way there.
   */
  onTargetMoved?: (by: number) => void;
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
  /** Any scroll of the knitter's own stops a glide where it is. */
  private readonly onOwnInput = () => this.stopGlide();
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
    this.columns.slide = (places) => this.slideAcross(places);
    this.rows.slide = (places) => this.slideDown(places);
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
    // Changed on the panel: kept ready always or never from now on, and whatever was gliding left to the way it was going.
    let scrolledBy = scrollModes.scroll;
    this.offModes = onScrollModes(() => {
      const keep = this.keepingTiles;
      if (keep === "always") this.container.classList.add("chart-tiles-keep");
      if (keep === "off") this.container.classList.remove("chart-tiles-keep");
      if (scrollModes.scroll !== scrolledBy) {
        const byPlace = scrolledBy === "place" || scrollModes.scroll === "place";
        scrolledBy = scrollModes.scroll;
        if (byPlace) this.scrollAnother();
      }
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
      target: this.target,
      follow: this.content?.follow,
      point: this.point,
      columnsShowing: this.columnMap?.count ?? 0,
      rowsShowing: this.rowMap?.count ?? 0,
      cell: this.content?.cell ?? 0,
      chart: size,
      unpainted: view.width * view.height > 0 ? blank / (view.width * view.height) : 0,
      unpaintedNear: view.width * view.height > 0 ? near / (view.width * view.height) : 0,
      cost: this.cost,
      paints: this.paints,
      paintTime: this.paintTime,
      absorbed: { ...this.absorbedTotal },
      place: this.placing ? this.placed?.at : undefined,
    };
  }

  /**
   * Show this. Whatever changed is repainted: everything in view for a new
   * layout, size or wool, and only the rows a stitch has changed for progress.
   */
  show(content: TileContent) {
    const was = this.content;
    /*
     * The stitch being worked, held still while it showed, stays held when
     * it stops being outlined - the knitting closed - until the box comes to
     * rest: rounds out of view closing up as the box shows more of the chart
     * would otherwise slide it a few pixels, and the chart be seen to move.
     * Held so even once the box is no longer being sent to it (see hold),
     * which the page says as the knitting closes, before or after this: let
     * go of then, the rounds eased shut with nothing held, and the stitch
     * slid 5 pixels down, as the knitting closed, more often than not.
     */
    if (
      was?.follow !== undefined &&
      content.follow === undefined &&
      was.scene === content.scene &&
      (this.target === undefined || this.target === was.follow) &&
      this.followShowing()
    ) {
      this.target = this.stillFor = was.follow;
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

  /** A new chart: every line showing to begin with, then those the box needs, laid out at once. */
  private reset(content: TileContent) {
    const { layout, index } = content.scene;
    this.container.dataset.columns = String(layout.columns);
    this.container.dataset.rows = String(layout.rows);
    this.liveColumns = new LiveColumns(index);
    this.columnMap = everyColumn(layout.columns);
    this.rowMap = everyRow(layout.rows);
    this.columns.reset(columnPlaces(this.columnMap, content.cell, content.scene.breaks));
    this.rows.reset(rowPlaces(this.rowMap, content.cell));
    this.anchorColumns();
    this.placed = undefined;
    if (this.placing) this.settlePlace();
    else if (content.collapse) this.settle(true);
    this.version++;
  }

  /**
   * A chart laid out afresh, its right-hand edge put at the sheet's, which
   * the box is scrolled from (see scroll-corner), whatever width the sheet
   * still is from the chart before: then what is in view is as far from that
   * edge as the box is, and the sheet takes the chart's width at rest with
   * nothing on screen moving. A box scrolled from the left has the chart at
   * the sheet's left-hand edge instead. Closed up, the layer slides with the
   * box's scroll to show the chart from edge to edge, whatever width the
   * sheet is (see along), and nothing more is needed.
   */
  private anchorColumns() {
    if (this.content?.collapse) return;
    const width = parseFloat(this.sheet.style.width) || 0;
    this.columns.anchor(scrollsFromRight(this.scroller) && width > 0 ? width - this.size().width : 0);
  }

  /**
   * Give the sheet a width, and keep everything on it where it is on screen
   * if `keep`: scrolled from its right-hand edge, the box holds that edge
   * still, so the sheet's left-hand edge moves as it grows or shrinks, and the
   * layer is moved back by as much. Scrolled from the left, nothing moves.
   */
  private sheetWidth(width: number, keep: boolean) {
    const was = this.sheet.offsetLeft;
    this.sheet.style.width = `${width}px`;
    if (keep) this.columns.offset(this.sheet.offsetLeft - was);
  }

  /**
   * Where the box's scroll across puts the layer, with columns laid out
   * `places`: from where the box is along the room it has to scroll, as the
   * sheet now is, to as far along those columns (see along). The box goes
   * past the chart by its own padding, the margin left for a join's arrow,
   * and the round numbers.
   */
  private slideAcross(places: Places, left = this.scrolledTo().left): number {
    if (this.placing) return this.slideByPlace(places, left, true);
    const course = this.courseAcross(places);
    if (!course) return 0;
    const box = this.within(left - this.sheet.offsetLeft, course.near, course.room);
    return box - boxAt(course, box);
  }

  /**
   * The way across as the box's scroll sees it, with columns laid out
   * `places` (see Course): nothing while the sheet has no size yet, or no
   * room to scroll along, when the layer stays at its edge. The box goes
   * past the chart by its own padding, the margin left for a join's arrow,
   * and the round numbers.
   */
  private courseAcross(places: Places): Course | undefined {
    const content = this.content;
    const width = parseFloat(this.sheet.style.width) || 0;
    if (!content?.collapse || width <= 0) return undefined;
    const style = getComputedStyle(this.scroller);
    const near = (parseFloat(style.paddingLeft) || 0) + content.margin;
    const far = gutter(content.cell) + (parseFloat(style.paddingRight) || 0);
    const size = this.scroller.clientWidth;
    const room = width - gutter(content.cell) + near + far - size;
    if (room <= 2) return undefined;
    const home = scrollsFromRight(this.scroller) ? 1 : 0;
    // The sheet is in whole pixels (see size): the part of one it is wider than the lines at rest is room past them.
    const over = roundedUp(this.columns.rest.start[0] + gutter(content.cell));
    return { places, rest: this.columns.rest, ref: this.columns.ref, size, near, far: far + over, room, home, cell: content.cell, open: scrollModes.scroll === "universal" ? this.openLines().columns : undefined };
  }

  /** And down, with rows laid out `places`, the box going past the chart by its padding. */
  private slideDown(places: Places, top = this.scrolledTo().top): number {
    if (this.placing) return this.slideByPlace(places, top, false);
    const course = this.courseDown(places);
    if (!course) return 0;
    const box = this.within(top - this.sheet.offsetTop, course.near, course.room);
    return box - boxAt(course, box);
  }

  private courseDown(places: Places): Course | undefined {
    const content = this.content;
    const height = parseFloat(this.sheet.style.height) || 0;
    if (!content?.collapse || height <= 0) return undefined;
    const style = getComputedStyle(this.scroller);
    const near = parseFloat(style.paddingTop) || 0;
    const far = parseFloat(style.paddingBottom) || 0;
    const size = this.scroller.clientHeight;
    const room = height + near + far - size;
    if (room <= 2) return undefined;
    const over = roundedUp(this.rows.rest.start[0]);
    return { places, rest: this.rows.rest, ref: this.rows.ref, size, near, far: far + over, room, home: 0, cell: content.cell, open: scrollModes.scroll === "universal" ? this.openLines().rows : undefined };
  }

  /** Whether the box is scrolled by place: see place, and scroll-modes. */
  private get placing(): boolean {
    return scrollModes.scroll === "place" && !!this.content?.collapse;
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
   * Scrolled by place, where the box's scroll puts the layer, with lines
   * laid out `places`: where the box is along the sheet, less where it shows
   * the chart from with the place where it stands in it (see boxFor). At a
   * scroll other than the one the place was brought up to date for - sampled
   * for the browser to slide the layer by (see slideWithScroll), or a frame
   * on - the box shows the chart from as much further along, as far as the
   * chart goes: scrolled past its edge on a sheet too long for it, the layer
   * goes with the box.
   */
  private slideByPlace(places: Places, scroll: number, across: boolean): number {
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
   * Scrolled by place, at rest: what of a pixel the box's scroll stands off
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
    const off = { x: this.slideByPlace(this.columns.places, scroll.left, true), y: this.slideByPlace(this.rows.places, scroll.top, false) };
    placed.slack = { x: Math.abs(off.x) < 1 ? off.x : 0, y: Math.abs(off.y) < 1 ? off.y : 0 };
  }

  /** The scrolls at which the layer, slid by place, begins or stops going with the box: where the box comes to an edge of the chart. For the browser's keyframes: see slideWithScroll. */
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
   * Scrolled by place: the place brought up to date with the box's scroll -
   * dragged as far as the scroll has gone since (see dragged) - and the lines
   * with the place, those the box shows from it sent for (see
   * PlaceChart.screen), or laid out at once on a new chart. Says which
   * changed, and whether the place went further than the box is long, when
   * easing the lines would only sweep them across it.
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
      placed = this.placed = { chart: new PlaceChart(content.scene), scene: content.scene, at: corner };
      if (scroll.left !== 0 || scroll.top !== 0) placed.at = this.placeAtScroll(placed, box, scroll);
      fresh = true;
    }
    let far = false;
    const was = placed.box;
    if (was && was.cell === box.cell && (was.across.size !== box.across.size || was.down.size !== box.down.size)) {
      // The box another size, showing what it showed from where it was: the place is whatever is now where it stands.
      const view = this.showing(true);
      placed.at = { column: placeUnder(this.columns.target, view.x, box.across), row: placeUnder(this.rows.target, view.y, box.down) };
      placed.slack = undefined;
    } else if (placed.scroll) {
      const [dx, dy] = [scroll.left - placed.scroll.left, scroll.top - placed.scroll.top];
      if (dx !== 0 || dy !== 0) placed.at = dragged(placed.chart, box, placed.at, dx, dy);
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
   * Scrolled by place: the place of a box found already scrolled along its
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
   * Scrolled by place: the box put, at once, where the point `point` of the
   * chart stands `inBox` - a stitch gone straight to, the point a zoom was
   * about - with the lines it shows there laid out and the sheet the chart's
   * size, the layer at its corner. Says where on the sheet the point then is,
   * for the page to scroll the box to: its scroll is then taken as found.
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
   * Set to scroll another way, on the panel (see scroll-modes): to scroll by
   * place, the place is whatever is under the box now, and the lines it
   * shows from there ease in; from it, the chart is laid out afresh for the
   * box where it is, every row showing again.
   */
  private scrollAnother() {
    const content = this.content;
    if (!content?.collapse) return;
    this.stopGlide();
    if (scrollModes.scroll !== "place") {
      this.reset(content);
      return;
    }
    const box = this.placeBox();
    const view = this.showing(true);
    this.placed = {
      chart: new PlaceChart(content.scene),
      scene: content.scene,
      at: { column: placeUnder(this.columns.target, view.x, box.across), row: placeUnder(this.rows.target, view.y, box.down) },
      scroll: this.scrolledTo(),
      box,
    };
    for (const axis of [this.columns, this.rows]) axis.absorbed(0);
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
   * Bring the columns up to date with the rows in view, counted by where the
   * lines are going, so that easing never moves the window. Says whether they
   * changed. `fresh` lays them out at once, with nothing to hold still, and
   * `view` is where the box's top left corner is on the chart.
   */
  private settle(fresh: boolean, view: () => { x: number; y: number } = () => this.showing(true)): boolean {
    const content = this.content!;
    if (!this.liveColumns!.moveTo(...this.rowsInView(view().y))) return false;
    this.columnMap = mapOf(this.liveColumns!);
    const to = columnPlaces(this.columnMap, content.cell, content.scene.breaks);
    if (fresh) {
      this.columns.reset(to);
      this.anchorColumns();
      return true;
    }
    const held = this.columnHeld();
    if (held !== undefined) {
      this.columns.retarget(to, held);
      this.keepColumnsInBox();
    } else if (this.sendColumns(to, view().x)) this.keepColumnsInBox(false);
    return true;
  }

  /**
   * The columns sent on, with nothing held, from where they are going now to
   * `to`, the box `from` along the chart: where the box's scroll puts them
   * (see along) - unless they open or close in a block near the box (see
   * blockNear), when the column in the middle of the box is held still
   * instead, and the rest open and close about it. The scroll's pivot shares
   * out what opens or closes about it, and a block opening there shoved
   * everything beyond it in the box along at once - at an end of the chart,
   * where the pivot is the box's edge, everything: flung down a raglan from
   * its neck, its columns opening beyond the round's first went by in a
   * frame. Held, the block opens past the box's edge, there to scroll to,
   * and nothing in the box moves but with the finger. Columns opening here
   * and there, as a yoke's make-ones do, go as the scroll puts them, an edge
   * the box is at kept at its own. Not while the box is being sent to a
   * stitch, or zoomed about a point, which hold what they do. Says whether it
   * held anything.
   */
  private sendColumns(to: Places, from: number): boolean {
    const was = this.columns.target;
    const size = this.scroller.clientWidth;
    const held = !this.glide && this.target === undefined && !this.point && blockNear(was, to, from, size, blockOf) ? middleLine(was, to, from + size / 2) : undefined;
    if (held === undefined) {
      this.columns.send(to);
      return false;
    }
    this.columns.retarget(to, held);
    return true;
  }

  /**
   * What is held let go of as far as it would carry the chart's edge into
   * the box, where the box's scroll can't follow: held for columns opened
   * past one edge of the box (see sendColumns), and the box then scrolled on
   * to the chart's far edge before it came to rest, that edge would come into
   * the box by as much, blank paper past it, and the chart jump back for it
   * at rest. So as the box nears an edge the chart stays at it, as it does
   * with nothing held, while the scroll goes on to its end.
   */
  private keepHeldInChart() {
    const axis = this.columns;
    if (this.placing || this.glide || this.target !== undefined || this.point || axis.moving || Math.abs(axis.held) < 0.5) return;
    const course = this.courseAcross(axis.places);
    if (!course) return;
    const box = Math.min(course.room - course.near, Math.max(-course.near, this.scrolledTo().left - this.sheet.offsetLeft));
    const scrolled = boxAt(course, box);
    // From where the box shows the chart, between its two edges as the scroll can show them.
    const shown = scrolled - axis.held;
    const within = Math.min(Math.max(shown, -course.near), Math.max(-course.near, axis.places.start[0] + course.far - course.size));
    if (Math.abs(within - shown) >= 0.5) axis.absorbed(scrolled - within);
  }

  /**
   * The rows in view, by where they are going, with the box `y` down the
   * chart: those any part of which is in it. Never none: a box off the chart,
   * flung past its edge while the sheet is still large or not yet caught up
   * with a zoom, counts the rows nearest it, as a box at that edge would.
   * With no rows there would be no columns.
   *
   * Measured by the box's outer size, so a scrollbar coming or going cannot
   * feed back into it.
   */
  private rowsInView(y: number, places: Places = this.rows.target): [number, number] {
    const lines = this.content!.scene.layout.rows;
    const { start, size } = places;
    const span = this.scroller.offsetHeight;
    const within = (from: number) => rowsWithin(start, size, lines, from, from + span);
    let [first, last] = within(y);
    if (last < first) [first, last] = within(y < 0 ? 0 : Math.max(0, start[0] - span));
    return last < first ? [1, lines] : [first, last];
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

  /**
   * Which column to hold still as the columns move, if any: one being
   * scrolled or zoomed to, or the stitch being worked if it is on screen.
   * Otherwise the layer goes only where the box's scroll puts it (see
   * along), and holds no column of its own.
   */
  private columnHeld(): number | undefined {
    const { scene, follow } = this.content!;
    // Gliding about the chart opened out, the point the stitch goes to is the pivot, the box sent to keep it there each frame: see glideFrame.
    if (this.glide) return undefined;
    if (this.point) return this.point.column;
    // As before #80, the stitch being gone to is held still however far out of sight (see scroll-modes).
    const anywhere = scrollModes.glide === "hold";
    if (this.target !== undefined && scene.rowOf[this.target] && (anywhere || this.showingAcross(this.target))) return scene.columnOf[this.target];
    if (this.followShowing()) return scene.columnOf[follow!];
    return undefined;
  }

  /**
   * Where to send the box for the stitch `id`, out of sight, to come to rest
   * `inBox` - from the box's top left - once it is there: with the lines then
   * showing laid out as they will be, and nothing held still on the way, so
   * that the lines open and close about the scroll's own pivot as the box
   * goes (see along), as for a scroll by hand. What opens or closes between
   * here and there comes into it only through where the scroll puts the
   * pivot; the rest is what the box will show once there. Worked out as
   * settle would: the scroll down that puts the stitch's row where it should
   * be, the rows never closing up; the rows in view there, and the columns
   * those need; and the scroll across that puts the stitch where it should be
   * among them - where the box is along the chart only ever grows as it
   * scrolls on, so each is found by halving. A scroll the box can't take is
   * held at the end it can. As a scroll of the box's own.
   */
  destination(id: number, inBox: { x: number; y: number }, held = { across: false, down: false }): { left: number; top: number } | undefined {
    const content = this.content;
    // Scrolled by place, the box is sent to where the stitch is drawn now, and sent on as the lines change on the way.
    if (!content?.collapse || !this.liveColumns || !this.columnMap || this.placing) return undefined;
    const { scene, cell } = content;
    const row = scene.rowOf[id];
    if (!row) return undefined;
    const column = scene.columnOf[id];
    const box = this.scroller;
    const [lowest, highest] = scrollAcross(box);
    const deepest = Math.max(0, box.scrollHeight - box.clientHeight);
    const sheetLeft = this.sheet.offsetLeft;
    const sheetTop = this.sheet.offsetTop;
    // The scroll, between `low` and `high`, at which `off` - how far the stitch is from where it should be - comes to nought.
    const solve = (low: number, high: number, off: (at: number) => number) => {
      if (high <= low || off(low) >= 0) return low;
      if (off(high) <= 0) return high;
      for (let k = 0; k < 48 && high - low > 0.01; k++) {
        const mid = (low + high) / 2;
        if (off(mid) < 0) low = mid;
        else high = mid;
      }
      return (low + high) / 2;
    };
    const rows = this.rows.target;
    // An axis the stitch is held still on goes where it is drawn now, and shows the chart from its place there as the lines are going.
    const drawn = this.place(id)!;
    const down = (at: number) => this.slideDown(rows, at) + this.rows.targetHeld;
    const top = held.down ? drawn.y - inBox.y : solve(0, deepest, (at) => at - (down(at) + rows.start[row] - inBox.y));
    // What the box shows there, from the chart's own top left, and so the columns it needs.
    const live = new LiveColumns(this.liveColumns.index);
    live.moveTo(...this.rowsInView(held.down ? rows.start[row] - inBox.y : top - sheetTop - down(top), rows));
    const columns = columnPlaces(mapOf(live), cell, scene.breaks);
    const across = (at: number) => this.slideAcross(columns, at) + this.columns.targetHeld;
    const left = held.across ? sheetLeft + drawn.x - inBox.x : solve(lowest, highest, (at) => at - (sheetLeft + across(at) + columns.start[column] - inBox.x));
    return { left, top };
  }

  /**
   * Scrolled from the right, whether the chart's right-hand edge, as drawn
   * now, is within a box of the box's: near enough for the box to be
   * scrolled to it before rest, past which it can't be until then (see
   * keepColumnsInBox). Further off, columns opening between the two can
   * run on out of sight.
   */
  private nearRight(): boolean {
    if (!scrollsFromRight(this.scroller)) return false;
    const view = this.showing();
    return this.columns.places.start[0] <= view.x + 2 * view.width;
  }

  /**
   * And the columns, always but while zoomed about a point: the box stays
   * inside the chart as the columns move, however those between the line
   * held and an edge open or close. Above all, the chart's right-hand edge -
   * column 1, and the round numbers beside it - is never carried into the
   * box, as it would be when columns close between it and a stitch held
   * still near it: the box can't be scrolled past that edge, so there would
   * be nothing in the gap, and the box would only be put right at rest, by a
   * scroll a phone can lose. A chart narrower than the box has nothing to
   * scroll, and is left as it is. `reach`: nor carried out of the box's
   * reach, past its right-hand edge - but for what is held still so that
   * nothing in the box moves (see sendColumns), where it is let go, to
   * scroll to once at rest: pulled back, it shoved what was in the box along,
   * 150 pixels in a frame, flung down a raglan from its neck as its columns
   * opened beyond the round's first.
   */
  private keepColumnsInBox(reach = true) {
    if (this.point) return;
    const size = this.scroller.clientWidth;
    // The chart, its round numbers, and the box's own padding past them.
    const room = gutter(this.content!.cell) + (parseFloat(getComputedStyle(this.scroller).paddingRight) || 0);
    if (this.columns.target.start[0] + room < size) return;
    const left = this.sheet.offsetLeft;
    const was = this.columns.targetShift;
    const [lowest, highest] = scrollAcross(this.scroller);
    this.columns.keepBox(this.scrolledTo().left - left, size, lowest - left, room);
    if (reach && this.nearRight()) {
      /*
       * Nor carried out past the furthest right the box can go, which
       * holding a stitch still would do as columns close between it and
       * the edge: the box can't follow it there, and what it held would be
       * out of reach. Scrolled from the left, the sheet grows to meet it.
       *
       * Only with that edge within a box of the box, though. Further off,
       * columns opening between the two run on out of sight, and are taken
       * into the sheet at rest, as those closing there are: held back only
       * as they opened, the stitch held would creep a column each time.
       */
      const most = highest - left - (this.columns.target.start[0] + room - size);
      if (this.columns.targetShift > most) this.columns.targetShift = most;
    }
    const by = this.columns.targetShift - was;
    if (this.target !== undefined && Math.abs(by) >= 0.5) this.onTargetMoved?.(by);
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
   * While the box is moving the sheet only ever grows, which never moves its
   * scroll. At rest, the layer goes back to the sheet's corner, the sheet
   * takes the chart's size, and the box is scrolled by however far the layer
   * moved. Says whether the layer moved, and with it every place on the sheet.
   */
  private fitSheet(time: number): boolean {
    const content = this.content!;
    const wanted = this.size();
    const style = this.sheet.style;
    if (!content.collapse) {
      style.width = `${wanted.width}px`;
      style.height = `${wanted.height}px`;
      return false;
    }
    const still = !this.touching && !this.columns.moving && !this.rows.moving && time - this.movedAt >= settling;
    const width = parseFloat(style.width) || 0;
    const height = parseFloat(style.height) || 0;
    // Moved by a hundredth of a pixel or more: the sums of where the scroll puts the layer may come to less. Scrolled by place, by half a pixel: the place is kept as it is, and what of a pixel a scroll can't make up stays with the layer.
    const least = this.placing ? 0.5 : 0.01;
    const shifted = Math.abs(this.columns.shift) >= least || Math.abs(this.rows.shift) >= least;
    if (!still) {
      if (width === 0) {
        // Nothing on it yet to keep still.
        this.sheetWidth(wanted.width, false);
        style.height = `${wanted.height}px`;
      } else if (this.target !== undefined && !this.aimedAhead(true) && wanted.width > width) {
        /*
         * While the box is being sent to a stitch, a sheet too narrow for it
         * would leave the stitch out of reach until rest. So it grows,
         * keeping everything where it is on screen, and the box is sent
         * again to the same place, which the browser now counts from an
         * edge further away.
         */
        this.sheetWidth(wanted.width, true);
        this.onTargetMoved?.(0);
      }
      if (width > 0 && this.target !== undefined && !this.aimedAhead(false) && wanted.height > height) {
        /*
         * And too short for it, the box would stop short of the stitch, held
         * at the sheet's foot, and be left there at rest with the stitch out
         * of sight. It grows downwards, which moves nothing above, the rows
         * held where they are against the box's longer way to scroll.
         */
        style.height = `${wanted.height}px`;
        this.rows.limit(this.rows.targetShift);
        this.onTargetMoved?.(0);
      }
      if (width > 0 && this.placing) {
        /*
         * Scrolled by place, the layer stays where the place puts it as
         * lines open, and the chart may come to lie past the sheet's far
         * edges - its left, scrolled from the right, and its foot - where
         * the box's scroll would stop short of it until rest. So the sheet
         * grows that way, under the layer, which moves nothing and never
         * the scroll. Past its other edges it can't, and what lies there is
         * out of reach until rest; and it never shrinks while the box
         * moves, so that past the chart's edge the box scrolls on with the
         * chart still.
         */
        const now = parseFloat(style.width) || 0;
        const tall = parseFloat(style.height) || 0;
        const past = scrollsFromRight(this.scroller) ? -this.columns.targetShift : this.columns.targetShift + wanted.width - now;
        if (past > 0.5) this.sheetWidth(now + Math.ceil(past), true);
        const below = this.rows.targetShift + wanted.height - tall;
        if (below > 0.5) style.height = `${tall + Math.ceil(below)}px`;
      }
      /*
       * Otherwise the sheet keeps its size until rest, whatever opens and
       * closes meanwhile: the layer slides with the box's scroll so that the
       * box shows the chart from edge to edge however wide or tall it has
       * grown or shrunk (see along), and a scroll under way is never moved.
       */
      /*
       * Looked at again until at rest, while there is something to put right
       * then: a stitch or a point held to let go of, or the sheet. A finger
       * still down looks again itself when it lifts.
       */
      // Scrolled by place, a part of a pixel too: it is taken up at rest (see takeSlack).
      const slack = this.placing && (this.columns.shift !== 0 || this.rows.shift !== 0);
      const owed = shifted || slack || width !== wanted.width || height !== wanted.height || this.target !== undefined || this.point;
      if (!this.touching && owed) this.schedule();
      return false;
    }
    this.target = undefined;
    this.stillFor = undefined;
    this.aimed = undefined;
    this.point = undefined;
    const placed = this.placing ? this.placed : undefined;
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
     * fit. Scrolled from its right-hand edge, the box keeps its place as the
     * sheet shrinks away from it, the layer moving back by as much (see
     * sheetWidth): it is only scrolled across by however far the layer had
     * moved beyond that - nothing, when the columns that closed were all to
     * the left of the line held, as they most often are. A scroll set here
     * can be lost on a phone scrolling the box itself; one not set cannot.
     * It is what is held taken into the scroll, as a glide takes it each
     * frame (see absorb), where the lines the scroll is measured along are
     * made those showing: then the scroll puts the box just as far along as
     * it is, and what was held, the layer's shift, is the scroll's to make.
     */
    const { left, top } = this.scrolledTo();
    // Whether the pivot is measured along the lines as they are now from here on: see keepsRef.
    const view = this.showing();
    const keepColumns = keepsRef(this.columns.ref, this.columns.places, view.width, content.cell);
    const keepRows = keepsRef(this.rows.ref, this.rows.places, view.height, content.cell);
    this.sheetWidth(wanted.width, width > 0);
    style.height = `${wanted.height}px`;
    const x = this.columns.rebase(keepColumns);
    const y = this.rows.rebase(keepRows);
    /*
     * Scrolled by place: the same place, at the scroll the box is about to
     * have - said before the layer is put, which is put for every scroll
     * round about (see slideWithScroll): made for the scroll as it was, the
     * layer stood, for the frame until it was put again, as far from where
     * it goes as the scroll had been moved.
     */
    if (placed) placed.scroll = { left: Math.abs(x) >= 0.5 ? left - x : left, top: Math.abs(y) >= 0.5 ? top - y : top };
    this.shiftLayer(0, 0);
    if (Math.abs(x) >= 0.5) this.scroller.scrollLeft = left - x;
    if (placed ? Math.abs(y) >= 0.5 : y) this.scroller.scrollTop = top - y;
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
    // Whether the lines changed where they are going, or the sheet its size: where the box is being sent may have moved (see reAim).
    let settled = false;
    const sheetWas = `${this.sheet.style.width}|${this.sheet.style.height}|${this.sheet.offsetLeft}`;
    if (this.placing) {
      const changed = this.settlePlace();
      settled = changed.columns || changed.rows;
      const now = changed.far || this.cost > budget || reducedMotion();
      for (const [axis, across, sent] of [[this.columns, true, changed.columns], [this.rows, false, changed.rows]] as const) {
        if (!sent) continue;
        const was = axis.places;
        axis.go(time, now);
        this.movedOn(was, axis.places, across);
        moved = true;
      }
    } else if (content.collapse && this.liveColumns) {
      const live = this.liveColumns;
      const rowsWere = [live.first, live.last];
      settled = this.settle(false);
      if (settled) {
        // No row in view before still in view: easing would only sweep the columns across the box.
        const jumped = live.last < rowsWere[0] || live.first > rowsWere[1];
        const was = this.columns.places;
        this.columns.go(time, jumped || this.cost > budget || reducedMotion());
        this.movedOn(was, this.columns.places, true);
        moved = true;
      }
    }
    for (const [axis, across] of [[this.columns, true], [this.rows, false]] as const) {
      if (!axis.moving) continue;
      const was = axis.places;
      // Finished at once when the frames of easing have turned out too slow.
      axis.step(time, this.cost > budget);
      this.movedOn(was, axis.places, across);
      moved = true;
    }
    const shown = `${this.columnMap?.count ?? 0}|${this.rowMap?.count ?? 0}`;
    if (shown !== this.shown) {
      this.shown = shown;
      this.container.dataset.columnsShowing = String(this.columnMap?.count ?? 0);
      this.container.dataset.rowsShowing = String(this.rowMap?.count ?? 0);
    }
    // The layer goes where the box's scroll puts it, every frame.
    this.columns.follow();
    this.rows.follow();
    const rebased = this.fitSheet(time);
    // And again for the sheet as it is now, given a size or brought to rest.
    this.columns.follow();
    this.rows.follow();
    this.keepHeldInChart();
    this.reAim(settled || rebased || sheetWas !== `${this.sheet.style.width}|${this.sheet.style.height}|${this.sheet.offsetLeft}`);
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
   * the chart's far side to its right-hand edge (see Glide's setOff), and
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
    if (!content || this.touching || this.glide || this.target !== undefined || this.columns.moving || this.rows.moving) return;
    const at = this.placeOnLayer(id);
    if (!at) return;
    const { margin } = content;
    const view = this.showing();
    const size = this.size();
    // As far along and down the chart as the box can go: see reachable, in Chart.
    const x = Math.min(Math.max(at.x - inBox.x, -margin), Math.max(size.width - view.width, -margin));
    const y = Math.min(Math.max(at.y - inBox.y, 0), Math.max(size.height - view.height, 0));
    /*
     * The stretch the box will show on its way: from where the glide sets off,
     * a box short of there, put at once (see Glide's setOff). Nearer than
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
   * Until the chart comes to rest, where the layer goes depends on the
   * scroll (see along). Put there from here, it is put a frame after the
   * scroll it was worked out for: a phone scrolls the box itself, frame by
   * frame, and tells the page of it after. Wherever the layer slides, the
   * chart then went on unevenly, a step ahead of where it should be on one
   * frame and behind it on the next, and now and then back a few pixels -
   * the stutter an iPhone showed across the bottom of the chart.
   *
   * So the layer is given keyframes over the box's scroll timelines: where
   * it goes at scrolls up to a box either side of the box, a 16th of a box
   * apart - the slide bends sharply where a block of lines opens - and at
   * either end. The browser puts it between them as it scrolls, in the same
   * frame. They are made again when the lines move, what is held changes,
   * the sheet changes size or the box comes within half a box of the end of
   * the stretch sampled; never only for a scroll. While lines ease they move
   * every frame, and the keyframes are made every frame, for half a box
   * either side: few enough that the browser drops no more frames for it
   * than for the layer held still.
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
        slide: (at: number) => this.slideAcross(this.columns.places, at),
        ends: this.placing ? this.placeEnds(true) : [],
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
        slide: (at: number) => this.slideDown(this.rows.places, at),
        ends: this.placing ? this.placeEnds(false) : [],
        side: "top" as const,
        frame: (by: number) => ({ transform: `translateY(${by}px)` }),
        index: 1,
        sheet: `${this.sheet.style.height}|${this.sheet.offsetTop}|${Math.round(origin.top * ratio)}`,
      },
    ];
    for (const { name, axis, at, range, size, progress, slide, ends, side, frame, index, sheet } of axes) {
      const [lowest, highest] = range;
      // Slid by place, the layer goes where the place puts it: made again when that has moved by a part of a pixel anyone could see.
      const byPlace = this.placing ? `|${Math.round(slide(at) * 4)}|${ends.map((end) => Math.round(end)).join(",")}` : "";
      const key = `${ids(axis.places)}|${ids(axis.rest)}|${ids(axis.ref)}|${axis.held}|${lowest}|${highest}|${size}|${sheet}${byPlace}`;
      const made = slider.made[name];
      const easing = axis.moving;
      // Half as far while lines ease, made again every frame.
      const reach = easing ? size / 2 : size;
      // Still good: the same lines, held the same, and the box well inside the stretch sampled, or that stretch reaching the end.
      if (made && !made.easing && made.key === key && (at - made.from >= reach / 2 || made.from <= lowest) && (made.to - at >= reach / 2 || made.to >= highest)) continue;
      const from = Math.max(lowest, at - reach);
      const to = Math.min(highest, at + reach);
      let frames: Keyframe[];
      if (highest - lowest <= 1) {
        const by = snap(origin[side] - at, slide(at) + axis.held);
        frames = [{ offset: 0, ...frame(by) }, { offset: 1, ...frame(by) }];
      } else {
        // At the same scrolls each time they are made, whatever the box's own: made afresh as lines ease, the layer then goes between the same points.
        // On whole pixels of the screen, as the scroll is, so that the steps between keyframes are too: see below.
        const step = Math.max(2, Math.round((size / 16) * ratio) / ratio);
        const scrolls = new Set([lowest, highest]);
        for (let s = lowest + Math.ceil((from - lowest) / step) * step; s <= to; s += step) scrolls.add(s);
        // And where the slide bends, slid by place: on whole pixels, as the rest.
        for (const end of ends) if (end > lowest && end < highest) scrolls.add(lowest + Math.round((end - lowest) * ratio) / ratio);
        // And every half a box for two boxes beyond, should the browser scroll on that far before they are made again.
        const far = step * Math.max(1, Math.round(size / 2 / step));
        for (let k = 1; k <= 4; k++) {
          for (const s of [from - k * far, to + k * far]) if (s > lowest && s < highest) scrolls.add(lowest + Math.round((s - lowest) / step) * step);
        }
        frames = [...scrolls]
          .map((s) => ({ offset: progress(s, range), by: snap(origin[side] - s, slide(s) + axis.held) }))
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
    const sent = this.target !== undefined || this.glide !== undefined;
    if (follow === undefined || sent || this.followShowing()) return this.tellAway(undefined);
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
   * Hold this stitch still when lines move, until the box comes to rest: the
   * chart is about to scroll to it. Counted as moving from now, so the hold
   * lasts until the scroll has had time to begin.
   */
  /**
   * The box about to glide to the stitch `id`, to bring it `inBox`: where to
   * send it. Each way, across and down, the stitch is held still as the
   * lines move while it is in the box that way, and the box goes to where
   * it is drawn now; while it is out of the box that way it is not held -
   * the lines open and close about the scroll's own pivot, as for a scroll
   * by hand - and the box goes to where it will be, worked out ahead (see
   * destination). Held still out of sight as well, the stitch kept its place
   * however much opened between it and the box, and everything in the box
   * was pushed by as much instead: going on to the next round from part way
   * along one, 448 pixels in a frame. As the lines change on the way, or the
   * stitch comes into the box, the box is sent on (see onAim).
   */
  aimTo(id: number, inBox: { x: number; y: number }): { left: number; top: number } | undefined {
    this.target = id;
    this.stillFor = undefined;
    this.movedAt = performance.now();
    this.schedule();
    const to = this.whereFor(id, inBox);
    this.aimed = to && { id, inBox, ...to, showing: this.showingKey(id) };
    return to;
  }

  /**
   * As for #80 (see scroll-modes): whether the box is going where the stitch
   * will be, worked out ahead, and not holding it still that way - when the
   * sheet keeps its size on the way, as for any scroll, for grown as for a
   * stitch held still, the layer was moved back by as much and carried the
   * chart's edge, and the stitch, out of the box's reach. Taking what is held
   * into the scroll as the box glides (#81) does without it.
   */
  private aimedAhead(across: boolean): boolean {
    const aimed = this.aimed;
    if (scrollModes.glide !== "ahead" || !aimed || this.target !== aimed.id) return false;
    return across ? !this.showingAcross(aimed.id) : !this.showingDown(aimed.id);
  }

  /** Which ways a stitch is in the box: across, down, both or neither. */
  private showingKey(id: number): string {
    return `${this.showingAcross(id) ? "x" : ""}${this.showingDown(id) ? "y" : ""}`;
  }

  /** Where the box goes for the stitch `id` to come to rest `inBox`: see aimTo. */
  private whereFor(id: number, inBox: { x: number; y: number }): { left: number; top: number } | undefined {
    const held = { across: this.showingAcross(id), down: this.showingDown(id) };
    if (!held.across || !held.down) {
      const ahead = this.destination(id, inBox, held);
      if (ahead) return ahead;
    }
    const at = this.place(id);
    // From the same edge as the sheet's offset in the box, whichever it is scrolled from: see scroll-corner.
    return at && { left: this.sheet.offsetLeft + at.x - inBox.x, top: at.y - inBox.y };
  }

  /**
   * The box sent on, if where it is going has changed: the lines the box
   * needs there settled differently than worked out, the stitch come on
   * screen and held still from now on, or the sheet grown under it.
   */
  private reAim(changed: boolean) {
    const aimed = this.aimed;
    if (!aimed || this.target !== aimed.id || !this.onAim) return;
    const showing = this.showingKey(aimed.id);
    if (!changed && showing === aimed.showing) return;
    const to = this.whereFor(aimed.id, aimed.inBox);
    if (!to) return;
    this.aimed = { ...aimed, ...to, showing };
    if (Math.abs(to.left - aimed.left) >= 0.5 || Math.abs(to.top - aimed.top) >= 0.5) this.onAim(to);
  }

  /** The chart opened out each way, every line showing: see glideTo. */
  private openLines(): { columns: Places; rows: Places } {
    const content = this.content!;
    const known = this.opened;
    if (known && known.cell === content.cell && known.scene === content.scene) return known;
    const { layout, breaks } = content.scene;
    const made = {
      cell: content.cell,
      scene: content.scene,
      columns: columnPlaces(everyColumn(layout.columns), content.cell, breaks),
      rows: rowPlaces(everyRow(layout.rows), content.cell),
    };
    this.opened = made;
    return made;
  }

  /**
   * Glide the stitch `id` to `inBox`, from the box's top left - or put it
   * there at once, not `smooth`. Moved about the chart opened out, where
   * every stitch has one place whatever is open or closed up on screen: the
   * point of it in the box where the stitch goes is carried there, frame by
   * frame, to the stitch's own place - as far each frame as the screen
   * shows, so that what is closed up between is crossed at once rather than
   * stood still over - and the box is scrolled, each frame, to put that point
   * there with the lines as they are that frame. So it is the point the lines
   * open and close about, nothing else is held, and the box comes to rest
   * with the stitch where it goes, however the lines opened on the way.
   */
  glideTo(id: number, inBox: { x: number; y: number }, smooth = true) {
    const content = this.content;
    if (!content?.collapse || !content.scene.rowOf[id]) return;
    if (this.placing) {
      this.glideByPlace(id, inBox, smooth);
      return;
    }
    this.stopGlide();
    const open = this.openLines();
    const view = this.showing();
    const now = performance.now();
    const at = {
      x: universalOf(this.columns.places, open.columns, view.x + inBox.x),
      y: universalOf(this.rows.places, open.rows, view.y + inBox.y),
    };
    const goal = this.goalOf(id);
    const distance = Math.hypot(placeOf(this.columns.places, open.columns, goal.x) - (view.x + inBox.x), placeOf(this.rows.places, open.rows, goal.y) - (view.y + inBox.y));
    this.target = undefined;
    this.stillFor = undefined;
    this.glide = { id, inBox, at: smooth ? at : goal, speed: { x: 0, y: 0 }, anchor: {}, start: now, time: smooth ? glideTime(distance) : 0, last: now, frame: 0 };
    this.scroller.dataset.gliding = "";
    this.glideFrame(now);
  }

  /**
   * Scrolled by place, the stitch `id` glided to `inBox`, or put there at
   * once: the place dragged, frame by frame, by some of how far the stitch
   * has yet to go on screen, with the lines as they are that frame - so what
   * opens on the way is taken in as it opens - and the box's scroll sent
   * after it as far as the sheet lets it go, the layer making up the rest
   * until the sheet takes the chart's size, at rest (see fitSheet). It is
   * the place that is sent, never the scroll: sent by the box's scroll,
   * columns opening on the way between the place and the chart's right-hand
   * edge carried that edge past the end of the sheet, where the scroll could
   * not follow until rest, and the stitch came to rest as far short of
   * where it goes. Further than a box and a half off,
   * it is put a box short at once - the lines laid out as they show there,
   * and the box scrolled there - in the frame after the one the tap is seen
   * in, and glides in from there: see setOff and waiting, in glide. Sent
   * again to the same stitch on the way, it goes on as it was going.
   */
  private glideByPlace(id: number, within: { x: number; y: number }, smooth: boolean) {
    const { scene } = this.content!;
    // Down the box, where it goes is counted as for a jump (see jumpTo): from the sheet's own top.
    const inBox = { x: within.x, y: within.y + this.sheet.offsetTop };
    if (smooth && this.glide?.id === id) {
      // On its way there already, and sent again - the box another size, for the panel below it: it goes on from where it has got to, as fast as it was going, to where the stitch now goes.
      this.glide.inBox = inBox;
      // Said on the box still: the page, stopping a glide of its own before it sends this, says otherwise.
      this.scroller.dataset.gliding = "";
      return;
    }
    const now = performance.now();
    /*
     * On its way to another stitch - the knitting gone on a stitch before
     * the box has caught up - it goes on from where it has got to, as fast
     * as the box was going and for as long as it had left, as the page's own
     * glide does (see Glide.to): set off again from a standstill at every
     * stitch, it went in fits and starts. A stitch gliding in the box goes
     * the other way from the box under it.
     */
    const going = smooth ? this.glide : undefined;
    const speed = going ? { x: going.anchor.x === undefined ? going.speed.x : -going.speed.x, y: going.anchor.y === undefined ? going.speed.y : -going.speed.y } : { x: 0, y: 0 };
    this.stopGlide();
    this.target = undefined;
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
    this.glide = { id, inBox, at: { x: 0, y: 0 }, speed, anchor: {}, start: now, time, last: now, frame: 0, wait };
    this.scroller.dataset.gliding = "";
    if (wait) this.glide.frame = requestAnimationFrame(this.glideFrameByPlace);
    else this.glideFrameByPlace(now);
  }

  /** The stitch `id` as a point of the chart: the corner of its cell that places are counted from. */
  private pointOf(id: number): Place {
    const { scene } = this.content!;
    return { column: { line: scene.columnOf[id], part: 0 }, row: { line: scene.rowOf[id], part: 0 } };
  }

  /** Scrolled by place: the box put at once where a point of the chart stands `inBox` (see putPlace), and scrolled there. */
  private putInBox(point: Place, inBox: { x: number; y: number }) {
    const at = this.putPlace(point, inBox);
    this.scroller.scrollLeft = this.sheet.offsetLeft + at.x - inBox.x;
    this.scroller.scrollTop = this.sheet.offsetTop + at.y - inBox.y;
  }

  /** Whether the box has further to go, either way, than a glide goes all the way: see setOff, in glide. */
  private farOff(away: { x: number; y: number }): boolean {
    const box = this.placed?.box ?? this.placeBox();
    return Math.abs(away.x) > box.across.size * glideFarOff || Math.abs(away.y) > box.down.size * glideFarOff;
  }

  /**
   * Scrolled by place, a glide setting off from afar: the box put, at once,
   * a box short of where the point goes each way it is far off, and left
   * where it is the other way. Says how far it then has to go.
   */
  private setOffByPlace(point: Place, inBox: { x: number; y: number }): { x: number; y: number } {
    const away = this.awayFrom(point, inBox);
    if (!this.farOff(away)) return away;
    const box = this.placed?.box ?? this.placeBox();
    const view = this.showing();
    const spot = (far: number, size: number, goes: number, drawn: number) => (Math.abs(far) > size * glideFarOff ? goes + Math.sign(far) * size : drawn);
    this.putInBox(point, {
      x: spot(away.x, box.across.size, inBox.x, coordOf(this.columns.places, point.column, box.across) - view.x),
      y: spot(away.y, box.down.size, inBox.y, coordOf(this.rows.places, point.row, box.down) - view.y),
    });
    return this.awayFrom(point, inBox);
  }

  /** Scrolled by place: how far the box has yet to go, across and down, for a point of the chart to stand `inBox` - or as near there as the box can be put - with the lines as they are drawn now. */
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

  /** A frame of a glide by place: see glideByPlace. */
  private readonly glideFrameByPlace = (now: number) => {
    const glide = this.glide;
    if (!glide || !this.content) return;
    if (glide.wait) {
      if (--glide.wait > 0) {
        glide.frame = requestAnimationFrame(this.glideFrameByPlace);
        return;
      }
      if (!this.placing || !this.placed) return this.stopGlide();
      const left = this.setOffByPlace(this.pointOf(glide.id), glide.inBox);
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
    if (!placed?.box || !this.placing) return this.stopGlide();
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
     * by - the layer makes up (see slideByPlace), and the scroll is owed,
     * to take when it can. Only as far as the place was dragged, never by
     * what the layer is moved for: while lines ease open the sheet is ahead
     * of them, the layer moved to make up for it, and the scroll sent after
     * that wandered along the sheet with nothing on screen moving. The
     * place is said to be at the scroll set, or it would be dragged on by
     * it.
     */
    const owed = (glide.owed ??= { x: 0, y: 0 });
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
    } else glide.frame = requestAnimationFrame(this.glideFrameByPlace);
  };

  /** Where the stitch is on the chart opened out: its column's and its row's place there. */
  private goalOf(id: number): { x: number; y: number } {
    const { scene } = this.content!;
    const open = this.openLines();
    return { x: open.columns.start[scene.columnOf[id]], y: open.rows.start[scene.rowOf[id]] };
  }

  /** Stop gliding where the box is. */
  stopGlide() {
    const glide = this.glide;
    if (!glide) return;
    cancelAnimationFrame(glide.frame);
    this.glide = undefined;
    delete this.scroller.dataset.gliding;
  }

  /** A frame of a glide: see glideTo. */
  private readonly glideFrame = (now: number) => {
    const glide = this.glide;
    if (!glide || !this.content) return;
    // The lines brought up to date with where the box is first, and the box then put for them as they are.
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    this.movedAt = performance.now();
    this.update();
    const open = this.openLines();
    const dt = Math.max(0, now - glide.last);
    glide.last = now;
    const goal = this.goalOf(glide.id);
    const left = Math.max(120, glide.time - (now - glide.start));
    let done = true;
    const view = this.showing();
    const box = { x: view.width, y: view.height };
    const from = { x: view.x, y: view.y };
    const cell = this.content.cell;
    for (const [axis, lines, opened] of [["x", this.columns.places, open.columns], ["y", this.rows.places, open.rows]] as const) {
      const there = placeOf(lines, opened, goal[axis]);
      /*
       * Out of the box this way, the point that is where the stitch goes is
       * carried to the stitch, and the lines open about it. In the box, the
       * stitch is: it glides to where it goes, as fast as it was coming, and
       * the lines open about it, so it goes straight there - opened about
       * the point instead, columns opening between the two carried it off
       * sideways on the way. Never back out: once in, it stays the pivot.
       */
      const onScreen = there - from[axis];
      if (glide.anchor[axis] === undefined && onScreen > -cell && onScreen < box[axis]) {
        glide.anchor[axis] = onScreen;
        glide.speed[axis] = -glide.speed[axis];
      }
      const anchor = glide.anchor[axis];
      if (anchor !== undefined) {
        const [moved, speed] = hermite(0, glide.speed[axis], glide.inBox[axis] - anchor, left, dt);
        glide.speed[axis] = speed;
        glide.anchor[axis] = anchor + moved;
        glide.at[axis] = goal[axis];
        if (Math.abs(glide.inBox[axis] - anchor - moved) > 0.5 || Math.abs(speed) > 0.01) done = false;
        continue;
      }
      const here = placeOf(lines, opened, glide.at[axis]);
      const [moved, speed] = hermite(0, glide.speed[axis], there - here, left, dt);
      glide.speed[axis] = speed;
      glide.at[axis] = universalOf(lines, opened, here + moved);
      if (Math.abs(there - here - moved) > 0.5 || Math.abs(speed) > 0.01) done = false;
    }
    // There, and the lines come to rest, which may yet carry the stitch on; or, whatever happens, a few seconds on.
    done = (done && !this.columns.moving && !this.rows.moving) || now - glide.start >= glide.time + 3000;
    // The box put where the point is where the stitch goes, with the lines as they are, as far as it can be.
    const across = this.courseAcross(this.columns.places);
    const down = this.courseDown(this.rows.places);
    // Where the box shows the chart from: the point, or the stitch, where it is in the box.
    const x = placeOf(this.columns.places, open.columns, glide.at.x) - (glide.anchor.x ?? glide.inBox.x);
    const y = placeOf(this.rows.places, open.rows, glide.at.y) - (glide.anchor.y ?? glide.inBox.y);
    if (across) this.scroller.scrollLeft = this.sheet.offsetLeft + scrollFor(across, x + this.columns.held);
    else this.scroller.scrollLeft = this.sheet.offsetLeft + x;
    if (down) this.scroller.scrollTop = this.sheet.offsetTop + scrollFor(down, y + this.rows.held);
    else this.scroller.scrollTop = this.sheet.offsetTop + y;
    this.columns.follow();
    this.rows.follow();
    const [px, py] = this.onPixels(this.columns.shift, this.rows.shift);
    this.shiftLayer(px, py);
    this.onMove?.(true);
    if (done) {
      this.stopGlide();
      this.schedule();
    } else glide.frame = requestAnimationFrame(this.glideFrame);
  };

  hold(id: number | undefined) {
    // Let go of, the stitch being worked as the knitting closed stays held until rest: see show.
    if (id === undefined && this.stillFor !== undefined && this.target === this.stillFor) return;
    this.target = id;
    this.stillFor = undefined;
    this.aimed = undefined;
    this.movedAt = performance.now();
    this.schedule();
  }

  /**
   * The box scrolled by the page itself, this frame (see glide): the layer
   * is put to match at once, rather than a frame later when the browser
   * tells of the scroll, and the box counts as moving.
   */
  scrolled(): { left: number; top: number } {
    this.movedAt = performance.now();
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    this.update();
    return this.absorb();
  }

  /**
   * What is held, each way, taken into the box's scroll, the page having set
   * it this frame anyway (see scrolled): the box put along the sheet where,
   * holding nothing, it shows just what it shows now (see absorb in
   * scroll-model), so that nothing on screen moves for it. Then where the box
   * shows the chart depends again on its scroll and the lines alone, whatever
   * held a stitch still or grew the sheet on the way. Not while the lines are
   * easing that way, which carry what is held with them. Says how far the
   * scroll was moved, for whatever sets it to go on from there.
   */
  private absorb(): { left: number; top: number } {
    const moved = { left: 0, top: 0 };
    // Only so as for #81 (see scroll-modes).
    if (scrollModes.glide !== "absorb") return moved;
    const ways = [
      { axis: this.columns, course: () => this.courseAcross(this.columns.places), side: "left" as const, edge: () => this.sheet.offsetLeft, at: () => this.scrolledTo().left },
      { axis: this.rows, course: () => this.courseDown(this.rows.places), side: "top" as const, edge: () => this.sheet.offsetTop, at: () => this.scrolledTo().top },
    ];
    for (const { axis, course: courseOf, side, edge, at } of ways) {
      if (axis.moving || Math.abs(axis.held) < 0.5 || Math.abs(axis.targetHeld - axis.held) > 0.01) continue;
      const course = courseOf();
      if (!course) continue;
      const box = Math.min(course.room - course.near, Math.max(-course.near, at() - edge()));
      const shown = boxAt(course, box) - axis.held;
      const to = absorb(course, box, axis.held);
      if (Math.abs(to.box - box) < 0.5) continue;
      if (side === "left") this.scroller.scrollLeft += to.box - box;
      else this.scroller.scrollTop += to.box - box;
      // Whole pixels, as the browser has the scroll: what is left over stays held.
      const now = Math.min(course.room - course.near, Math.max(-course.near, at() - edge()));
      axis.absorbed(boxAt(course, now) - shown);
      moved[side] = now - box;
    }
    if (moved.left || moved.top) {
      this.absorbedTotal = { x: this.absorbedTotal.x + moved.left, y: this.absorbedTotal.y + moved.top };
      if (this.aimed) this.aimed = { ...this.aimed, left: this.aimed.left + moved.left, top: this.aimed.top + moved.top };
      const [x, y] = this.onPixels(this.columns.shift, this.rows.shift);
      this.shiftLayer(x, y);
    }
    return moved;
  }

  /**
   * Where the stitch the box is going to will come to rest worked out again,
   * and the box sent on there if that has changed (see onAim): what was held
   * taken into the scroll (see absorb), the box went on by as much, nothing
   * on screen moving - to where the stitch would have come to rest had what
   * was held stayed so. Held at the chart's edge, that was past it, and
   * going on to the next round zoomed out, from far along the one before,
   * the box stopped up to 530 pixels short of the edge, the stitch out of
   * sight past it.
   */
  aimAgain() {
    this.reAim(true);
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
   * The box sent straight to a stitch, to put it `inBox` - from the box's
   * top left - in one frame: the knitting begun on a chart, or gone on to
   * one laid out afresh, a sleeve put on hold. As for a zoom (see
   * zoomedTo), the lines the box needs there are laid out at once, nothing
   * held still, and the sheet takes the chart's size, before the box is
   * scrolled to where the stitch now is, which this says. Sent there with
   * the lines it needed where it was, the lines it needs once there opened
   * about the stitch held still as the sheet grew round it, and could carry
   * the box a chart's width past the chart's edge, blank, until rest.
   */
  jumpTo(id: number, inBox: { x: number; y: number }): { x: number; y: number } | undefined {
    const content = this.content;
    if (!content) return undefined;
    const { cell, scene } = content;
    const row = scene.rowOf[id];
    if (!content.collapse || !row || !this.columnMap || !this.rowMap) return this.place(id);
    const column = scene.columnOf[id];
    this.target = id;
    this.stillFor = undefined;
    this.aimed = undefined;
    this.point = undefined;
    this.movedAt = performance.now();
    // Down the box, where it goes is counted as the page scrolls for it: from the sheet's own top, the box's padding below its own.
    if (this.placing) return this.putPlace({ column: { line: column, part: 0 }, row: { line: row, part: 0 } }, { x: inBox.x, y: inBox.y + this.sheet.offsetTop });
    const place = () => ({ x: this.columns.places.start[column], y: this.rows.places.start[row] });
    this.columns.reset(columnPlaces(this.columnMap, cell, scene.breaks));
    this.rows.reset(rowPlaces(this.rowMap, cell));
    /*
     * Only as far as the box can be scrolled, as for slideAcross: with the
     * stitch near an end of the chart, the box stops short of putting it
     * `inBox`, and the lines are those it shows there.
     */
    const style = getComputedStyle(this.scroller);
    const left = (parseFloat(style.paddingLeft) || 0) + content.margin;
    const right = (parseFloat(style.paddingRight) || 0) - this.scroller.clientWidth;
    const below = (parseFloat(style.paddingBottom) || 0) - this.scroller.clientHeight;
    const clamp = (at: number, low: number, high: number) => Math.max(low, Math.min(at, high));
    this.settle(true, () => {
      const at = place();
      const { width, height } = this.size();
      return { x: clamp(at.x - inBox.x, -left, width + right), y: clamp(at.y - inBox.y, 0, height + below) };
    });
    const size = this.size();
    this.sheet.style.width = `${size.width}px`;
    this.sheet.style.height = `${size.height}px`;
    for (const axis of [this.columns, this.rows]) axis.shift = axis.targetShift = 0;
    this.shiftLayer(0, 0);
    this.version++;
    this.onMove?.();
    this.schedule();
    return place();
  }

  /**
   * After a zoom, where on the sheet the point zoomed about has got to: a
   * point `x` across and `y` down the sheet before it, which is to be put back
   * at `screenX`, `screenY` on screen. Its place is worked out from the column
   * and row it was in, not scaled, with the lines showing that the box needs
   * once scrolled there, laid out at once; that column and row are then held
   * still while any others the box turns out to need come and go.
   */
  zoomedTo(x: number, y: number, screenX: number, screenY: number): { x: number; y: number } | undefined {
    const content = this.content;
    const before = this.before;
    if (!content || !before || !content.collapse) return undefined;
    const { cell, scene } = content;
    const ratio = cell / before.cell;
    const column = lineAt(before.columns, scene.layout.columns, x - before.x, cell, ratio);
    const row = lineAt(before.rows, scene.layout.rows, y - before.y, cell, ratio);
    this.point = { column: column.line, row: row.line };
    this.movedAt = performance.now();
    const place = () => ({
      x: this.columns.places.start[column.line] + column.offset,
      y: this.rows.places.start[row.line] + row.offset,
    });
    // Where in the box the point will be, and so what of the chart the box will show.
    const box = this.scroller.getBoundingClientRect();
    const inBox = { x: screenX - box.left - this.scroller.clientLeft, y: screenY - box.top - this.scroller.clientTop };
    if (this.placing) {
      // Scrolled by place, the point is put there and nothing held: what opens and closes after does so about the place.
      this.point = undefined;
      const spans = this.placeBox();
      const along = (found: { line: number; offset: number }, lines: number, span: Span): Along =>
        found.line < 1
          ? { line: 0, part: span.far > 0 ? Math.min(1, Math.max(0, found.offset / span.far)) : 0 }
          : found.line > lines
            ? { line: lines + 1, part: span.near > 0 ? Math.min(1, Math.max(0, 1 + found.offset / span.near)) : 1 }
            : { line: found.line, part: Math.min(1, Math.max(0, found.offset / cell)) };
      return this.putPlace({ column: along(column, scene.layout.columns, spans.across), row: along(row, scene.layout.rows, spans.down) }, inBox);
    }
    this.columns.reset(columnPlaces(this.columnMap!, cell, scene.breaks));
    this.rows.reset(rowPlaces(this.rowMap!, cell));
    this.settle(true, () => {
      const at = place();
      return { x: at.x - inBox.x, y: at.y - inBox.y };
    });
    // The sheet takes the chart's new size now, before the box is scrolled to the point: the layer then at its edge.
    const size = this.size();
    this.sheet.style.width = `${size.width}px`;
    this.sheet.style.height = `${size.height}px`;
    // Where the scroll puts it once there, the lines being those the sheet has the size of.
    for (const axis of [this.columns, this.rows]) axis.shift = axis.targetShift = 0;
    this.shiftLayer(0, 0);
    this.version++;
    this.onMove?.();
    // Painted once the box has its new scroll.
    this.schedule();
    return place();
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
      `glide ${scrollModes.glide}  scroll ${scrollModes.scroll}  keep ${scrollModes.keep}`,
    ].join("\n");
  }

  remove() {
    this.element.remove();
  }
}
