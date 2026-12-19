import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { layOutSweater } from "../../reading/layout";
import { sceneOf } from "./chart-scene";
import { defaultColours, gutter } from "./chart-painter";
import { LiveColumns, mapOf } from "./column-window";
import { TileView, type TileContent, tileSize, along, type Places, Reach, reach } from "./tile-view";
import { testSweater } from "../../compiler/engine/test-sweater";
import type { Palette } from "../../reading/palette";
import { upTo } from "../../reading/places";

const built = buildSweater(testSweater, "one");
const layout = layOutSweater(built.stitches, built.rounds, built.roundKinds, built.roundPieces);
const scene = sceneOf(layout, built.stitches, built.rounds);
const palette = { A: { name: "A", hex: "#333333" }, B: { name: "B", hex: "#cccccc" } } as unknown as Palette;

/** A canvas context that only counts the tiles painted, by where each was painted from. */
let painted: string[] = [];
const context = () => {
  let at = "";
  return new Proxy(
    {},
    {
      get: (target: Record<string, unknown>, key: string) => {
        if (key === "setTransform") return (_a: number, _b: number, _c: number, _d: number, x: number, y: number) => (at = `${x}|${y}`);
        if (key === "restore") return () => painted.push(at);
        return key in target ? target[key] : () => {};
      },
      set: (target: Record<string, unknown>, key: string, value: unknown) => {
        target[key] = value;
        return true;
      },
    },
  );
};

const box = (width: number, height: number) => {
  const scroller = document.createElement("div");
  const sheet = document.createElement("div");
  const container = document.createElement("div");
  sheet.appendChild(container);
  scroller.appendChild(sheet);
  document.body.appendChild(scroller);
  Object.defineProperty(scroller, "clientWidth", { value: width });
  Object.defineProperty(scroller, "clientHeight", { value: height });
  Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });
  Object.defineProperty(scroller, "scrollTop", { value: 0, writable: true, configurable: true });
  return { scroller, sheet, container };
};

// Kept the same between renders, as the chart's memos keep them: a new one is a change to repaint for.
const hatch: [number, number][] = [];
const onHold: Set<number>[] = [];
const content = (change: Partial<TileContent> = {}): TileContent => ({
  scene,
  cell: 40,
  palette,
  soFar: upTo(0),
  hatch,
  onHold,
  colours: defaultColours,
  margin: 0,
  ...change,
});

describe("the chart on tiles", () => {
  beforeEach(() => {
    painted = [];
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => context() as unknown as CanvasRenderingContext2D);
    // The clock stopped, so painting never runs out of time for the tiles just out of view, however busy the machine.
    vi.spyOn(performance, "now").mockImplementation(() => 1000);
  });
  afterEach(() => vi.restoreAllMocks());

  it("paints the tiles in view and a little way past them, and no more", () => {
    const { scroller, sheet, container } = box(300, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content());
    const canvases = container.querySelectorAll("canvas");
    // 300 wide and 200 tall, and 128 past each edge: two tiles across and two down.
    expect(canvases.length).toBe(4);
    expect(new Set(painted).size).toBe(4);
    view.destroy();
    expect(container.querySelectorAll("canvas").length).toBe(0);
  });

  it("repaints only the tiles over a stitch when it is worked, and all of them for a zoom", () => {
    const { scroller, sheet, container } = box(300, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content());
    painted = [];
    // Nothing changed: nothing repainted.
    view.show(content());
    expect(painted).toEqual([]);
    // A stitch of the top row is worked where the row begins, at the chart's right-hand edge, out of the box: nothing in it is repainted.
    const top = scene.index.id[scene.index.start[layout.rows]];
    view.show(content({ soFar: upTo(top - 1) }));
    painted = [];
    view.show(content({ soFar: upTo(top) }));
    expect(painted).toEqual([]);
    // And where it ends, at the left, in the box: the tile over it, at the top, and not the one beside it along the row.
    const end = scene.index.id[scene.index.start[layout.rows + 1] - 1];
    view.show(content({ soFar: upTo(end - 1) }));
    painted = [];
    view.show(content({ soFar: upTo(end) }));
    expect(painted).toHaveLength(1);
    expect(painted[0].endsWith("|0")).toBe(true);
    painted = [];
    // A zoom changes the room left of the chart too: every tile is painted from the chart's new left edge.
    view.show(content({ soFar: upTo(end), cell: 32, margin: 16 }));
    expect(painted.length).toBe(container.querySelectorAll("canvas").length);
    expect(new Set(painted.map((at) => Number(at.split("|")[0])))).toEqual(new Set([16, 16 - tileSize]));
    view.destroy();
  });

  it("paints ahead what the box will show at a stitch far along, a couple of tiles at a time, and nothing twice", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { scroller, sheet, container } = box(300, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content());
    painted = [];
    // Where the top row begins, at the chart's right-hand edge, far from the box at its left.
    const far = scene.index.id[scene.index.start[layout.rows]];
    view.warm(far, { x: 130, y: 80 });
    expect(painted).toHaveLength(2);
    vi.runAllTimers();
    // From a box short of there - where the glide sets off - to there: a box and a half across at least, the top row of tiles first.
    expect(painted.length).toBeGreaterThanOrEqual(3);
    expect(painted[0].endsWith("|0")).toBe(true);
    expect(new Set(painted).size).toBe(painted.length);
    // Each then on the page, so that the box finds them there.
    expect(container.querySelectorAll("canvas").length).toBeGreaterThanOrEqual(4 + painted.length - 2);
    painted = [];
    view.warm(far, { x: 130, y: 80 });
    vi.runAllTimers();
    expect(painted).toEqual([]);
    // Near the box, there is nothing to paint ahead.
    view.warm(scene.index.id[scene.index.start[layout.rows + 1] - 1], { x: 130, y: 80 });
    vi.runAllTimers();
    expect(painted).toEqual([]);
    view.destroy();
    vi.useRealTimers();
  });

  it("keeps the tiles near the box on the layer Safari keeps the pictures of, and puts none on the page unpainted", () => {
    const { scroller, sheet, container } = box(300, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content());
    const hot = container.querySelector(".chart-hot")!;
    // Every tile wanted, painted, on the hot layer; none anywhere else.
    expect(hot.querySelectorAll("canvas").length).toBe(4);
    expect(container.querySelectorAll("canvas").length).toBe(4);
    // Scrolled on a tile, those it had are kept for scrolling back, but off the hot layer, which has those wanted now.
    scroller.scrollLeft = 2 * tileSize;
    view.update();
    const kept = container.querySelectorAll(".chart-layer > canvas");
    expect(kept.length).toBeGreaterThan(0);
    for (const canvas of hot.querySelectorAll("canvas")) expect([...kept]).not.toContain(canvas);
    // And back: the same canvases on the hot layer again, painted already.
    painted = [];
    scroller.scrollLeft = 0;
    view.update();
    view.update();
    expect(painted).toEqual([]);
    expect(hot.querySelectorAll("canvas").length).toBe(4);
    view.destroy();
    expect(container.querySelectorAll("canvas").length).toBe(0);
  });

  it("keeps them so only while the box moves", () => {
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const { scroller, sheet, container } = box(300, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content());
    expect(container.classList.contains("chart-tiles-keep")).toBe(false);
    scroller.dispatchEvent(new Event("scroll"));
    expect(container.classList.contains("chart-tiles-keep")).toBe(true);
    view.update();
    expect(container.classList.contains("chart-tiles-keep")).toBe(true);
    // At rest a while after the last scroll.
    now += 200;
    view.update();
    expect(container.classList.contains("chart-tiles-keep")).toBe(false);
    view.destroy();
  });

  it("shows the round numbers only while the box is at rest, and by itself once it is", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    // Frames are run here, by hand.
    let frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const { scroller, sheet, container } = box(300, 200);
    const frame = () => {
      const due = frames;
      frames = [];
      for (const run of due) run(now);
    };
    /** A while gone by, and what was to be looked at then looked at. */
    const wait = (ms: number) => {
      now += ms;
      vi.advanceTimersByTime(ms);
      frame();
    };
    const touch = (type: string, fingers: number) => {
      const event = new Event(type);
      Object.defineProperty(event, "touches", { value: { length: fingers } });
      scroller.dispatchEvent(event);
      frame();
    };
    const strip = document.createElement("div");
    const ruler = strip.appendChild(document.createElement("div"));
    sheet.appendChild(strip);
    const view = new TileView(container, scroller, sheet);
    view.ruler = ruler;
    view.show(content());
    const still = () => strip.dataset.still;
    expect(ruler.children.length).toBeGreaterThan(0);
    // Just made, the box yet to be sent to the stitch; then at rest, with no scroll to say so.
    expect(still()).toBe("false");
    wait(200);
    expect(still()).toBe("true");
    // Put away the moment the box scrolls, and back once it has stopped.
    scroller.dispatchEvent(new Event("scroll"));
    frame();
    expect(still()).toBe("false");
    wait(100);
    expect(still()).toBe("false");
    wait(100);
    expect(still()).toBe("true");
    // A finger on it, however long it is held still, until it lifts and the box has come to rest.
    touch("touchstart", 1);
    expect(still()).toBe("false");
    wait(1000);
    expect(still()).toBe("false");
    touch("touchend", 0);
    expect(still()).toBe("false");
    wait(200);
    expect(still()).toBe("true");
    view.destroy();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("follows the box as it scrolls, keeping the tiles it has painted", () => {
    const { scroller, sheet, container } = box(300, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content());
    painted = [];
    scroller.scrollLeft = tileSize;
    view.update();
    // A column of tiles comes into view, and - the box having gone a tile in a frame, fast - the column past it too, on the way; the rest were painted already.
    expect(painted.length).toBe(4);
    // Painted from where each tile is, the chart moved under it: the columns two and three tiles along.
    expect(new Set(painted.map((at) => -Number(at.split("|")[0])))).toEqual(new Set([2 * tileSize, 3 * tileSize]));
    view.destroy();
  });
});

/**
 * A box the chart scrolls in, which keeps every scroll set on it by the view,
 * either way, and is scrolled by the knitter with `scrollTo`.
 */
const scrollingBox = (width: number, height: number) => {
  const { scroller, sheet, container } = box(width, height);
  Object.defineProperty(scroller, "offsetWidth", { value: width });
  Object.defineProperty(scroller, "offsetHeight", { value: height });
  // As tall as the sheet in it, as a browser has it, to scroll down to the sheet's foot.
  Object.defineProperty(scroller, "scrollHeight", { get: () => Math.max(height, parseFloat(sheet.style.height) || 0) });
  const at = { left: 0, top: 0 };
  const writes: string[] = [];
  for (const side of ["left", "top"] as const) {
    Object.defineProperty(scroller, side === "left" ? "scrollLeft" : "scrollTop", {
      get: () => at[side],
      set: (value: number) => {
        writes.push(`${side} ${value}`);
        at[side] = value;
      },
    });
  }
  const scrollTo = (x: number, y: number) => {
    at.left = x;
    at.top = y;
    scroller.dispatchEvent(new Event("scroll"));
  };
  /**
   * Fingers put on the box, moved or lifted. One finger `at` a point of the
   * page - here the box's corner, and the tiles' - is a finger panning the
   * chart, which is then its pivot (see TileView.pin). Two are no pivot:
   * they only keep the box from coming to rest, and the chart goes as it
   * does flung, sliding with the box's scroll.
   */
  const touch = (type: string, fingers: number, at?: { x: number; y: number }) => {
    const event = new Event(type);
    const touches = at && fingers === 1 ? [{ clientX: at.x, clientY: at.y }] : { length: fingers };
    Object.defineProperty(event, "touches", { value: touches });
    scroller.dispatchEvent(event);
    // The last finger lifted, the scroll it set going ends with it, as a browser says: no fling here but what is scrolled after (see TileView.gesture).
    if (fingers === 0 && (type === "touchend" || type === "touchcancel")) scroller.dispatchEvent(new Event("scrollend"));
  };
  return { scroller, sheet, container, writes, scrollTo, touch };
};

const idsIn = (row: number) => Array.from(scene.index.id.subarray(scene.index.start[row], scene.index.start[row + 1]));

describe("the chart on tiles, closed up", () => {
  const { rows } = layout;
  const cell = 40;
  /** Wide enough for every column, so every row has a stitch on screen and none closes up: the rows' own tests are below. */
  const wide = 4000;
  // Five rows in view: the box `top` down the chart shows rows first to first + 4.
  const topFor = (first: number) => (rows - first - 4) * cell;
  let now = 0;

  beforeEach(() => {
    painted = [];
    now = 1000;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => context() as unknown as CanvasRenderingContext2D);
    vi.spyOn(performance, "now").mockImplementation(() => now);
    // Frames are run here, by hand.
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  /** The first step up the chart, a row at a time, that changes the columns showing. */
  const firstChange = () => {
    const live = new LiveColumns(scene.index, scene.joins.across);
    for (let first = 1; first + 5 <= rows; first++) {
      live.moveTo(first, first + 4);
      const before = mapOf(live);
      if (live.moveTo(first + 1, first + 5)) return { first, before, after: mapOf(live) };
    }
    throw new Error("no change");
  };

  /**
   * A stitch in a row in view before and after that step, with columns
   * opening or closing to its left, and another in its row that columns open
   * or close between.
   */
  const heldStitch = () => {
    const { first, before, after } = firstChange();
    const ids = idsIn(first + 2);
    const gap = (a: number, b: number, map: typeof before) => map.leftOf[scene.columnOf[a]] - map.leftOf[scene.columnOf[b]];
    const id = ids.find((id) => before.leftOf[scene.columnOf[id]] !== after.leftOf[scene.columnOf[id]]);
    const other = ids.find((other) => id !== undefined && gap(other, id, before) !== gap(other, id, after));
    if (id === undefined || other === undefined) throw new Error("nothing moves");
    return { first, id, other };
  };

  /**
   * A box scrolled across from its right-hand edge, as the chart's is (see
   * scroll-corner): the sheet against that edge, growing and shrinking
   * leftwards, and where a stitch is across the box.
   */
  const fromRight = (width: number, height: number) => {
    const box = scrollingBox(width, height);
    box.scroller.style.direction = "rtl";
    Object.defineProperty(box.sheet, "offsetLeft", { get: () => width - (parseFloat(box.sheet.style.width) || 0) });
    Object.defineProperty(box.scroller, "scrollWidth", { get: () => Math.max(width, parseFloat(box.sheet.style.width) || 0) });
    return box;
  };
  const across = (view: TileView, box: { sheet: HTMLElement; scroller: HTMLElement }, id: number) => box.sheet.offsetLeft + view.place(id)!.x - box.scroller.scrollLeft;

  it("closes up the columns no row in view has a stitch in, the sheet as wide as the rest", () => {
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    scrollTo(0, topFor(1));
    const view = new TileView(container, scroller, sheet);
    now += 200;
    view.show(content({ collapse: true }));
    expect(container.dataset.rowsShowing).toBe(String(rows));
    const live = new LiveColumns(scene.index, scene.joins.across);
    live.moveTo(1, 5);
    const showing = mapOf(live).count;
    expect(showing).toBeLessThan(layout.columns);
    expect(container.dataset.columns).toBe(String(layout.columns));
    expect(container.dataset.columnsShowing).toBe(String(showing));
    expect(sheet.style.width).toBe(`${showing * cell + gutter(cell)}px`);
    // The columns showing side by side, with a stitch of a row in view in each, every row's running leftwards.
    const xs = new Set<number>();
    for (let row = 1; row <= 5; row++) {
      const places = idsIn(row).map((id) => view.place(id)!.x);
      places.forEach((x, k) => k > 0 && expect(x).toBeLessThan(places[k - 1]));
      places.forEach((x) => xs.add(x));
    }
    expect([...xs].sort((a, b) => a - b)).toEqual(Array.from({ length: showing }, (_, k) => k * cell));
    view.destroy();
  });

  it("holds the stitch being worked still on screen as the columns ease to their new places", () => {
    const { first, id, other } = heldStitch();
    const { scroller, sheet, container, writes, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const onScreen = () => view.place(id)!.x - scroller.scrollLeft;
    const held = onScreen();
    const from = view.place(other)!.x - scroller.scrollLeft;
    writes.length = 0;

    // A row further up the chart: the columns ease to their new places over the next frames.
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    now += 16;
    view.update();
    expect(onScreen()).toBeCloseTo(held, 6);
    now += 75;
    view.update();
    expect(onScreen()).toBeCloseTo(held, 6);
    const midway = view.place(other)!.x - scroller.scrollLeft;
    now += 100;
    view.update();
    expect(onScreen()).toBeCloseTo(held, 6);
    const to = view.place(other)!.x - scroller.scrollLeft;
    expect(to).not.toBeCloseTo(from, 6);
    expect(Math.min(from, to) < midway && midway < Math.max(from, to)).toBe(true);

    // At rest, the layer goes back to the sheet's edge and the box is scrolled once to match: nothing moves.
    expect(writes).toHaveLength(1);
    expect(onScreen()).toBeCloseTo(held, 6);
    expect(view.place(other)!.x - scroller.scrollLeft).toBeCloseTo(to, 6);
    expect(container.querySelector<HTMLElement>(".chart-layer")!.style.transform).toBe("");
    view.destroy();
  });

  it("never sets the box's scroll while a finger is on it or it is still moving", () => {
    const { first, id, other } = heldStitch();
    const box = fromRight(wide, 200);
    const { scroller, sheet, container, writes, scrollTo, touch } = box;
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const held = across(view, box, id);
    const from = across(view, box, other);
    writes.length = 0;

    // The finger on the stitch being worked itself.
    touch("touchstart", 1, { x: view.place(id)!.x + cell / 2, y: view.place(id)!.y + cell / 2 });
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    for (let frame = 0; frame < 60; frame++) {
      now += 16;
      view.update();
    }
    // A second, finger down, and the columns long since moved, those to its left: the box has not.
    expect(writes).toEqual([]);
    expect(across(view, box, other)).not.toBeCloseTo(from, 6);
    expect(across(view, box, id)).toBeCloseTo(held, 6);
    // The finger lifts, and the box coasts for a moment.
    touch("touchend", 0);
    now += 100;
    view.update();
    expect(writes).toEqual([]);
    // At rest, set once if at all, with nothing moving on screen.
    now += 100;
    view.update();
    expect(writes.length).toBeLessThanOrEqual(1);
    expect(across(view, box, id)).toBeCloseTo(held, 6);
    view.destroy();
  });

  it("where the browser tells when a scroll has ended, is put right at rest only once it has said so, or a second after the box last moved without", () => {
    // As Safari has since 26.2, and Chrome: see scrollEnds.
    vi.stubGlobal("onscrollend", null);
    const { first, id } = heldStitch();
    for (const told of [true, false]) {
      const { scroller, sheet, container, writes, scrollTo } = scrollingBox(wide, 200);
      const view = new TileView(container, scroller, sheet);
      view.show(content({ collapse: true, follow: id }));
      scrollTo(0, topFor(first));
      now += 200;
      view.update();
      const onScreen = () => view.place(id)!.x - scroller.scrollLeft;
      const held = onScreen();
      writes.length = 0;
      // A wheel scrolls the box a row up the chart, and the columns ease to their new places about the stitch being worked.
      scroller.dispatchEvent(new Event("wheel"));
      scrollTo(scroller.scrollLeft, topFor(first + 1));
      for (let frame = 0; frame < 30; frame++) {
        now += 16;
        view.update();
      }
      // Long after the box last moved, the browser has not said the scroll has ended: an iPhone's may be going on by itself.
      expect(writes).toEqual([]);
      expect(onScreen()).toBeCloseTo(held, 6);
      if (told) scroller.dispatchEvent(new Event("scrollend"));
      else now += 1000 - 30 * 16;
      now += 16;
      view.update();
      // Then put right, once, with nothing moving on screen.
      expect(writes, `told ${told}`).toHaveLength(1);
      expect(onScreen()).toBeCloseTo(held, 6);
      view.destroy();
    }
  });

  it("puts the layer back when the browser puts back the scroll put right at rest, nothing on screen moving, and puts it right again at the next rest", () => {
    const { first, id, other } = heldStitch();
    const { scroller, sheet, container, writes, scrollTo, touch } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const onScreen = (stitch: number) => view.place(stitch)!.x - scroller.scrollLeft;
    const layer = container.querySelector<HTMLElement>(".chart-layer")!;
    const held = onScreen(id);
    writes.length = 0;
    // Touched, and on a row further up the chart as if flung, the columns easing to their new places about the stitch, and on to rest: the scroll put right.
    touch("touchstart", 2);
    touch("touchend", 0);
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    let was = scroller.scrollLeft;
    for (let frame = 0; frame < 30 && writes.length === 0; frame++) {
      was = scroller.scrollLeft;
      now += 16;
      view.update();
    }
    expect(writes).toHaveLength(1);
    const put = scroller.scrollLeft;
    expect(Math.abs(put - was)).toBeGreaterThanOrEqual(cell - 1e-6);
    const rested = onScreen(other);
    // The browser puts the scroll back where it was, as an iPhone still scrolling the box does: the layer is put back by as much.
    now += 16;
    scrollTo(was, scroller.scrollTop);
    view.update();
    expect(onScreen(id)).toBeCloseTo(held, 6);
    expect(onScreen(other)).toBeCloseTo(rested, 6);
    expect(layer.style.transform).not.toBe("");
    // At the next rest the scroll is put right again, which the browser keeps this time.
    for (let frame = 0; frame < 30 && writes.length === 1; frame++) {
      now += 16;
      view.update();
    }
    expect(writes).toHaveLength(2);
    expect(scroller.scrollLeft).toBeCloseTo(put, 6);
    expect(onScreen(id)).toBeCloseTo(held, 6);
    expect(onScreen(other)).toBeCloseTo(rested, 6);
    expect(layer.style.transform).toBe("");
    view.destroy();
  });

  it("opens and closes its columns about the column under a finger on the chart, whatever stitch is being worked", () => {
    const { first, id, other } = heldStitch();
    const box = fromRight(wide, 200);
    const { scroller, sheet, container, writes, scrollTo, touch } = box;
    const view = new TileView(container, scroller, sheet);
    // The stitch being worked is on screen, and would be held still: the finger is on another in its row.
    view.show(content({ collapse: true, follow: other }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const [held, from] = [across(view, box, id), across(view, box, other)];
    writes.length = 0;
    touch("touchstart", 1, { x: view.place(id)!.x + cell / 2, y: view.place(id)!.y + cell / 2 });
    // A row further up the chart, the finger taking the sheet with it: the stitch under it stays there, every frame.
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    for (let frame = 0; frame < 20; frame++) {
      now += 16;
      view.update();
      expect(across(view, box, id), `frame ${frame}`).toBeCloseTo(held, 6);
    }
    // And the stitch being worked has moved, with the columns that opened or closed between the two.
    expect(Math.abs(across(view, box, other) - from)).toBeGreaterThanOrEqual(cell - 1e-6);
    expect(writes).toEqual([]);
    // The finger lifted, the box comes to rest - the layer back at the sheet's edge - with nothing moved on screen.
    const onScreen = [id, other].map((stitch) => across(view, box, stitch));
    touch("touchend", 0);
    now += 200;
    view.update();
    expect(container.querySelector<HTMLElement>(".chart-layer")!.style.transform).toBe("");
    [id, other].forEach((stitch, k) => expect(across(view, box, stitch)).toBeCloseTo(onScreen[k], 6));
    view.destroy();
  });

  it("is taken by a finger from the stitch the box was being sent to: the pivot is the finger from the moment it comes down", () => {
    const { first, id, other } = heldStitch();
    const box = fromRight(wide, 200);
    const { scroller, sheet, container, scrollTo, touch } = box;
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    // The box sent to a stitch, held still while it shows - until a finger comes down on another in its row.
    view.hold(other);
    expect(view.probe().target).toBe(other);
    const [held, from] = [across(view, box, id), across(view, box, other)];
    touch("touchstart", 1, { x: view.place(id)!.x + cell / 2, y: view.place(id)!.y + cell / 2 });
    expect(view.probe().target).toBeUndefined();
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    for (let frame = 0; frame < 20; frame++) {
      now += 16;
      view.update();
      expect(across(view, box, id), `frame ${frame}`).toBeCloseTo(held, 6);
    }
    expect(Math.abs(across(view, box, other) - from)).toBeGreaterThanOrEqual(cell - 1e-6);
    view.destroy();
  });

  it("catches the chart up with its right-hand edge as the box nears it, columns having opened between a finger and that edge", () => {
    /*
     * A step up the chart that opens columns to the right of a stitch in a
     * row in view either side of it: between the stitch and the edge the
     * box is scrolled from, where the sheet can't grow while a finger is
     * down. Held by the finger, the stitch kept its place and the edge went
     * on past the end of the scroll, out of reach until rest.
     */
    const live = new LiveColumns(scene.index, scene.joins.across);
    let found: { first: number; id: number; opened: number } | undefined;
    for (let first = 1; first + 6 <= rows && !found; first++) {
      live.moveTo(first, first + 4);
      const before = mapOf(live);
      live.moveTo(first + 1, first + 5);
      const after = mapOf(live);
      const opening = Array.from(after.order).filter((column) => !before.shows[column]);
      const id = idsIn(first + 2).find((one) => opening.filter((column) => column < scene.columnOf[one]).length >= 2 && before.leftOf[scene.columnOf[one]] > 12);
      if (id !== undefined) found = { first, id, opened: opening.filter((column) => column < scene.columnOf[id]).length };
    }
    if (!found) throw new Error("no step opens columns to the right of a stitch");
    const { first, id, opened } = found;
    const narrow = 6 * cell;
    const box = fromRight(narrow, 200);
    const { scroller, sheet, container, writes, scrollTo, touch } = box;
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    const rest = () => {
      for (let frame = 0; frame < 15; frame++) {
        now += 16;
        view.update();
      }
      now += 400;
      view.update();
    };
    scrollTo(0, topFor(first));
    rest();
    // The stitch in the middle of the box, well along from the right-hand end of the scroll.
    const middle = sheet.offsetLeft + view.place(id)!.x + cell / 2 - narrow / 2;
    scrollTo(middle, topFor(first));
    rest();
    const from = -scroller.scrollLeft;
    expect(from).toBeGreaterThan(Math.max(narrow, 2 * opened * cell));
    const held = across(view, box, id);
    // The chart's right-hand edge across the box, with its round numbers.
    const column1 = idsIn(first + 2).find((one) => scene.columnOf[one] === 1)!;
    const edge = () => sheet.offsetLeft + view.place(column1)!.x + cell + gutter(cell) - scroller.scrollLeft;
    writes.length = 0;
    touch("touchstart", 1, { x: view.place(id)!.x + cell / 2, y: view.place(id)!.y + cell / 2 });
    // A row down the chart: the columns open, and away from the end the finger keeps its stitch.
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    rest();
    expect(across(view, box, id)).toBeCloseTo(held, 6);
    // Panned right to the end, a few pixels at a time: the chart catches up, never more than half as fast again as the finger, and its edge is there at the end.
    let was = across(view, box, id);
    for (let at = scroller.scrollLeft; at < 0; ) {
      at = Math.min(0, at + 9);
      const step = at - scroller.scrollLeft;
      scrollTo(at, scroller.scrollTop);
      now += 16;
      view.update();
      const moved = across(view, box, id) - was;
      expect(moved, `scrolled to ${at}`).toBeLessThanOrEqual(-step + 1e-6);
      expect(moved, `scrolled to ${at}`).toBeGreaterThanOrEqual(-1.5 * step - 1e-6);
      was = across(view, box, id);
    }
    expect(edge()).toBeCloseTo(narrow, 6);
    // And back where the finger came down: the stitch under it, as it was.
    scrollTo(-from, scroller.scrollTop);
    now += 16;
    view.update();
    expect(across(view, box, id)).toBeCloseTo(held, 6);
    expect(writes).toEqual([]);
    view.destroy();
  });

  it("stays where it is on the sheet under a finger panning it, and slides with the scroll again from there once the finger lifts", () => {
    const narrow = 6 * cell;
    const { scroller, sheet, container, writes, scrollTo, touch } = scrollingBox(narrow, 200);
    scroller.style.direction = "rtl";
    Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    const { first } = firstChange();
    // At rest half way across the chart, the rows from `first` up in view.
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const middle = -((parseFloat(sheet.style.width) || 0) - narrow) / 2;
    scrollTo(middle, topFor(first));
    now += 200;
    view.update();
    const ids = idsIn(first + 2).filter((id) => view.place(id) !== undefined);
    const onSheet = () => ids.map((id) => view.place(id)!.x);
    // Where a stitch is across the tiles' box, which is the sheet: a finger on the one nearest the middle of the box.
    const inBox = (id: number) => sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft;
    const under = ids.reduce((best, one) => (Math.abs(inBox(one) - narrow / 2) < Math.abs(inBox(best) - narrow / 2) ? one : best));
    const columns = container.dataset.columnsShowing;
    writes.length = 0;
    touch("touchstart", 1, { x: view.place(under)!.x + cell / 2, y: view.place(under)!.y + cell / 2 });
    // A row up the chart: columns open or close, about the finger, and the sheet keeps the size it had.
    scrollTo(middle, topFor(first + 1));
    for (let frame = 0; frame < 20; frame++) {
      now += 16;
      view.update();
    }
    expect(container.dataset.columnsShowing).not.toBe(columns);
    const was = onSheet();
    // Panned on across, either way: the chart goes with the sheet, a pixel for a pixel, and nothing slides under the finger.
    for (const by of [-2 * cell, -cell / 2, cell, 3 * cell]) {
      scrollTo(middle + by, topFor(first + 1));
      now += 16;
      view.update();
      onSheet().forEach((x, k) => expect(x, `panned ${by}`).toBeCloseTo(was[k], 6));
    }
    expect(writes).toEqual([]);
    // The finger lifts where it is, the box flung on: nothing moves for that, and from there the layer slides with the scroll as it did.
    const lifted = middle + 3 * cell;
    touch("touchend", 0);
    now += 16;
    view.update();
    onSheet().forEach((x, k) => expect(x).toBeCloseTo(was[k], 6));
    const slid: number[] = [];
    for (const by of [cell, 2 * cell, 3 * cell]) {
      scrollTo(lifted + by, topFor(first + 1));
      now += 16;
      view.update();
      slid.push(onSheet()[0] - was[0]);
    }
    expect(slid.some((by) => Math.abs(by) > 0.01)).toBe(true);
    expect(writes).toEqual([]);
    view.destroy();
  });

  it("keeps the chart's edge at the box's under a finger at the end of the scroll as columns close, rather than let paper show past it, the stitch going with the chart there instead; lifted, nothing moves", () => {
    const narrow = 6 * cell;
    const { scroller, sheet, container, writes, scrollTo, touch } = scrollingBox(narrow, 200);
    scroller.style.direction = "rtl";
    Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    const layer = container.querySelector<HTMLElement>(".chart-layer")!;
    const shift = () => Number(/translate\((-?[\d.e-]+)px/.exec(layer.style.transform)?.[1] ?? 0);
    // How far into the box the chart's own left-hand edge is: paper past it, where more than nought.
    const left = () => sheet.offsetLeft + shift() - scroller.scrollLeft;
    const farLeft = () => narrow - (parseFloat(sheet.style.width) || 0);
    let caught = 0;
    const live = new LiveColumns(scene.index, scene.joins.across);
    for (let first = 1; first + 6 <= rows; first++) {
      // A row down the chart that closes columns, and a stitch in view either side of the step with one of them to its left.
      live.moveTo(first + 1, first + 5);
      const before = mapOf(live);
      live.moveTo(first, first + 4);
      const after = mapOf(live);
      const closing = Array.from(before.order).filter((column) => !after.shows[column]);
      const under = idsIn(first + 2)
        .filter((id) => closing.some((column) => column > scene.columnOf[id]))
        .reduce<number | undefined>((best, id) => (best === undefined || scene.columnOf[id] > scene.columnOf[best] ? id : best), undefined);
      if (under === undefined) continue;
      // At rest with that stitch a cell in from the box's right-hand edge: what closes to its left brings the chart's left-hand edge in towards it.
      scrollTo(0, topFor(first + 1));
      now += 200;
      view.update();
      scrollTo(Math.max(farLeft(), Math.min(0, sheet.offsetLeft + view.place(under)!.x - (narrow - 2 * cell))), topFor(first + 1));
      now += 200;
      view.update();
      const held = view.place(under)!.x;
      writes.length = 0;
      touch("touchstart", 1, { x: held + cell / 2, y: view.place(under)!.y + cell / 2 });
      scrollTo(scroller.scrollLeft, topFor(first));
      for (let frame = 0; frame < 20; frame++) {
        now += 16;
        view.update();
      }
      // Panned on to the sheet's far left, a few pixels a frame, and to the end: never paper past the chart's left-hand edge.
      for (let at = scroller.scrollLeft; ; at = Math.max(farLeft(), at - 7)) {
        scrollTo(at, scroller.scrollTop);
        now += 16;
        view.update();
        expect(left(), `rows ${first} up, scrolled ${at}`).toBeLessThan(0.5);
        if (at <= farLeft()) break;
      }
      expect(writes).toEqual([]);
      // At the end the chart's edge is the box's: where columns closed between the two, the stitch went with the chart to keep it there.
      expect(left(), `rows ${first} up, at the end`).toBeCloseTo(0, 6);
      if (Math.abs(view.place(under)!.x - held) > 0.5) caught++;
      const onScreen = sheet.offsetLeft + view.place(under)!.x - scroller.scrollLeft;
      touch("touchend", 0);
      now += 400;
      view.update();
      // Lifted, nothing moves.
      expect(left(), `rows ${first} up, at rest`).toBeCloseTo(0, 6);
      expect(sheet.offsetLeft + view.place(under)!.x - scroller.scrollLeft, `rows ${first} up, at rest`).toBeCloseTo(onScreen, 6);
    }
    // Columns did close between a finger and the chart's edge, and the chart was caught up with the end for them.
    expect(caught).toBeGreaterThan(0);
    view.destroy();
  });

  it("comes back to just where it was under a finger that wanders about and returns, whatever the way, and has the same chart wherever it stops on it", () => {
    const narrow = 6 * cell;
    for (const seed of [1, 2, 3, 4, 5]) {
      const { scroller, sheet, container, writes, scrollTo, touch } = scrollingBox(narrow, 200);
      scroller.style.direction = "rtl";
      Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
      Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
      const view = new TileView(container, scroller, sheet);
      view.show(content({ collapse: true }));
      const start = 2 + (seed % 3);
      scrollTo(0, topFor(start));
      now += 200;
      view.update();
      const middle = -((parseFloat(sheet.style.width) || 0) - narrow) / 2;
      scrollTo(middle, topFor(start));
      now += 200;
      view.update();
      // Every stitch of the chart, where it is on screen, and which lines show.
      const drawn = () => {
        const at: string[] = [`${container.dataset.columnsShowing}|${container.dataset.rowsShowing}`];
        for (let row = 1; row <= rows; row++) {
          for (const id of idsIn(row)) {
            const place = view.place(id)!;
            at.push(`${id}:${Math.round((sheet.offsetLeft + place.x - scroller.scrollLeft) * 1e4) / 1e4},${Math.round((place.y - scroller.scrollTop) * 1e4) / 1e4}`);
          }
        }
        return at;
      };
      const settle = () => {
        for (let frame = 0; frame < 15; frame++) {
          now += 16;
          view.update();
        }
      };
      const was = drawn();
      const ids = idsIn(start + 2).filter((id) => view.place(id) !== undefined);
      const inBox = (id: number) => sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft;
      const under = ids.reduce((best, one) => (Math.abs(inBox(one) - narrow / 2) < Math.abs(inBox(best) - narrow / 2) ? one : best));
      writes.length = 0;
      touch("touchstart", 1, { x: view.place(under)!.x + cell / 2, y: view.place(under)!.y + cell / 2 });
      let random = seed;
      const next = () => (random = (random * 1103515245 + 12345) % 2147483648) / 2147483648;
      // Somewhere along the way, come to twice by different ways: the chart there is the same chart.
      const stop = { left: middle + cell * 1.5, top: topFor(Math.min(rows - 6, start + 2)) };
      const seen: string[][] = [];
      for (let move = 0; move < 40; move++) {
        const first = Math.min(rows - 6, Math.max(1, start + Math.round((next() - 0.5) * 8)));
        scrollTo(middle + Math.round((next() - 0.5) * 6 * cell), topFor(first));
        // Now and then before the lines have got where they were going.
        const frames = Math.floor(next() * 12);
        for (let frame = 0; frame < frames; frame++) {
          now += 16;
          view.update();
        }
        if (move === 12 || move === 31) {
          scrollTo(stop.left, stop.top);
          settle();
          seen.push(drawn());
        }
      }
      expect(seen[1], `seed ${seed}, part way`).toEqual(seen[0]);
      scrollTo(middle, topFor(start));
      settle();
      expect(drawn(), `seed ${seed}`).toEqual(was);
      expect(writes).toEqual([]);
      // And lifted there, at rest: still.
      touch("touchend", 0);
      now += 400;
      view.update();
      expect(drawn(), `seed ${seed}, at rest`).toEqual(was);
      view.destroy();
    }
  });

  it("never carries the chart's right-hand edge into the box, whatever it holds still", () => {
    /*
     * A step up the chart that closes or opens columns between the chart's
     * right-hand edge and a stitch near it, which would be held still - and
     * the edge with it carried into the box, or out past it.
     */
    const live = new LiveColumns(scene.index, scene.joins.across);
    const narrow = 13 * cell + gutter(cell);
    let found: { first: number; id: number } | undefined;
    for (let first = 1; first + 5 <= rows && !found; first++) {
      live.moveTo(first, first + 4);
      const before = mapOf(live);
      if (!live.moveTo(first + 1, first + 5)) continue;
      const after = mapOf(live);
      const id = idsIn(first + 2).find((id) => {
        const column = scene.columnOf[id];
        const fromEdge = (map: typeof before) => map.count - map.leftOf[column];
        return fromEdge(before) !== fromEdge(after) && fromEdge(before) <= 10;
      });
      if (id !== undefined) found = { first, id };
    }
    if (!found) throw new Error("no step moves the edge against a stitch near it");
    const { first, id } = found;
    const { scroller, sheet, container, scrollTo } = scrollingBox(narrow, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    // At the chart's right-hand edge, the rows above `first` in view; then down a row, which closes the columns again.
    const toEdge = () => parseFloat(sheet.style.width) - narrow;
    scrollTo(toEdge(), topFor(first + 1));
    now += 200;
    view.update();
    scrollTo(toEdge(), topFor(first + 1));
    now += 200;
    view.update();
    const column1 = idsIn(first + 2).find((one) => scene.columnOf[one] === 1)!;
    const edge = () => view.place(column1)!.x + cell + gutter(cell);
    const boxRight = () => scroller.scrollLeft + narrow;
    expect(edge()).toBeCloseTo(boxRight(), 6);

    scrollTo(scroller.scrollLeft, topFor(first));
    for (let frame = 0; frame < 20; frame++) {
      now += 16;
      view.update();
      expect(edge(), `frame ${frame}`).toBeGreaterThanOrEqual(boxRight() - 1e-6);
    }
    view.destroy();
  });

  it("tells how far the stitch being scrolled to moves when keeping the edge out of the box moves it, for the scroll to follow", () => {
    const live = new LiveColumns(scene.index, scene.joins.across);
    const narrow = 13 * cell + gutter(cell);
    let found: { first: number; id: number } | undefined;
    for (let first = 1; first + 5 <= rows && !found; first++) {
      live.moveTo(first, first + 4);
      const before = mapOf(live);
      if (!live.moveTo(first + 1, first + 5)) continue;
      const after = mapOf(live);
      const id = idsIn(first + 2).find((id) => {
        const column = scene.columnOf[id];
        const fromEdge = (map: typeof before) => map.count - map.leftOf[column];
        return fromEdge(before) !== fromEdge(after) && fromEdge(before) <= 10;
      });
      if (id !== undefined) found = { first, id };
    }
    if (!found) throw new Error("no step moves the edge against a stitch near it");
    const { first, id } = found;
    const { scroller, sheet, container, scrollTo } = scrollingBox(narrow, 200);
    const view = new TileView(container, scroller, sheet);
    const told: number[] = [];
    view.onTargetMoved = (by) => told.push(by);
    view.show(content({ collapse: true }));
    const toEdge = () => parseFloat(sheet.style.width) - narrow;
    scrollTo(toEdge(), topFor(first + 1));
    now += 200;
    view.update();
    scrollTo(toEdge(), topFor(first + 1));
    now += 200;
    view.update();
    // Scrolling to the stitch, which the columns closing between it and the edge would carry the edge in with.
    // Where it is on screen: on the sheet, less the box's scroll, which coming to rest may set.
    const onScreen = () => view.place(id)!.x - scroller.scrollLeft;
    const was = onScreen();
    view.hold(id);
    scrollTo(scroller.scrollLeft, topFor(first));
    for (let frame = 0; frame < 20; frame++) {
      now += 16;
      view.update();
    }
    expect(told.length).toBeGreaterThan(0);
    expect(onScreen() - was).toBeCloseTo(told.reduce((sum, by) => sum + by, 0), 6);
    view.destroy();
  });

  it("scrolled across from the right, never sets the box's scroll across as columns close or open to the left of what it holds", () => {
    const { first } = heldStitch();
    const narrow = 13 * cell + gutter(cell);
    const { scroller, sheet, container, writes, scrollTo } = scrollingBox(narrow, 200);
    // As a box written right to left lays it out: the sheet against its right-hand edge, growing and shrinking leftwards.
    scroller.style.direction = "rtl";
    Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    // At the right-hand edge, scrolled nought, the rows above `first` in view; then down a row and back, closing columns and opening them.
    scrollTo(0, topFor(first + 1));
    now += 200;
    view.update();
    const edge = () => {
      const column1 = idsIn(first + 2).find((one) => scene.columnOf[one] === 1)!;
      return sheet.offsetLeft + view.place(column1)!.x + cell + gutter(cell) - scroller.scrollLeft;
    };
    for (const to of [first, first + 1]) {
      writes.length = 0;
      scrollTo(0, topFor(to));
      for (let frame = 0; frame < 30; frame++) {
        now += 16;
        view.update();
        // The chart's right-hand edge at the box's, every frame.
        expect(edge(), `frame ${frame}`).toBeCloseTo(narrow, 6);
      }
      expect(container.querySelector<HTMLElement>(".chart-layer")!.style.transform).toBe("");
      expect(writes.filter((write) => write.startsWith("left"))).toEqual([]);
    }
    view.destroy();
  });

  it("scrolled across from the right, holds the chart's left-hand edge at the far left, never leaves blank paper past an edge while columns change, and has every edge in reach at rest", () => {
    const narrow = 6 * cell;
    const { scroller, sheet, container, writes, scrollTo, touch } = scrollingBox(narrow, 200);
    scroller.style.direction = "rtl";
    Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    const layer = container.querySelector<HTMLElement>(".chart-layer")!;
    const shift = () => Number(/translate\((-?[\d.e-]+)px/.exec(layer.style.transform)?.[1] ?? 0);
    // Where the chart's left-hand edge is across the box, and how far its right-hand edge, with the round numbers, falls short of the box's.
    const left = () => sheet.offsetLeft + shift() - scroller.scrollLeft;
    const right = () => narrow - (left() + view.place(idsIn(1).find((id) => scene.columnOf[id] === 1)!)!.x - shift() + cell + gutter(cell));
    const frames = (count: number) => {
      for (let frame = 0; frame < count; frame++) {
        now += 16;
        view.update();
      }
    };
    let changed = 0;
    for (const inset of [0, narrow]) {
      for (let first = 1; first + 6 <= rows; first++) {
        // The box as far left as the sheet goes, or a box in from there, then a row up the chart - two fingers on it, to keep it from coming to rest.
        scrollTo(0, topFor(first));
        now += 200;
        view.update();
        scrollTo(narrow - (parseFloat(sheet.style.width) || 0) + inset, topFor(first));
        now += 200;
        view.update();
        const was = left();
        const columns = container.dataset.columnsShowing;
        writes.length = 0;
        touch("touchstart", 2);
        scrollTo(scroller.scrollLeft, topFor(first + 1));
        for (let frame = 0; frame < 30; frame++) {
          frames(1);
          // At the far left, the edge stays where it is, columns opening and closing away from it.
          if (inset === 0) expect(left(), `rows ${first} up, frame ${frame}`).toBeCloseTo(was, 6);
        }
        changed += Number(container.dataset.columnsShowing !== columns);
        /*
         * Before rest, the fingers still down, the box scrolled to either end
         * of the sheet shows no blank paper past that edge of the chart. A
         * block of columns opening beside the box is held off the screen,
         * nothing in the box shoved along for it (see sendLines), and may
         * leave the edge out of reach until rest; lines opening here and
         * there leave it where the scroll puts it.
         */
        scrollTo(narrow - (parseFloat(sheet.style.width) || 0), scroller.scrollTop);
        frames(1);
        expect(left(), `rows ${first} up, at the left`).toBeLessThan(1e-6);
        scrollTo(0, scroller.scrollTop);
        frames(1);
        expect(right(), `rows ${first} up, at the right`).toBeLessThan(1e-6);
        expect(writes.filter((write) => write.startsWith("left"))).toEqual([]);
        // At rest, the sheet sized for the chart, either end of the scroll shows that edge.
        touch("touchend", 0);
        now += 200;
        view.update();
        scrollTo(narrow - (parseFloat(sheet.style.width) || 0), scroller.scrollTop);
        now += 200;
        view.update();
        expect(left(), `rows ${first} up, at rest, at the left`).toBeCloseTo(0, 6);
        scrollTo(0, scroller.scrollTop);
        now += 200;
        view.update();
        expect(right(), `rows ${first} up, at rest, at the right`).toBeCloseTo(0, 6);
      }
    }
    // Columns did open and close.
    expect(changed).toBeGreaterThan(0);
    view.destroy();
  });

  it("scrolled across from the right, puts every column back where it was when the rows in view go and come back", () => {
    const narrow = 6 * cell;
    const { scroller, sheet, container, scrollTo } = scrollingBox(narrow, 200);
    scroller.style.direction = "rtl";
    Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    const settle = () => {
      for (let frame = 0; frame < 15; frame++) {
        now += 16;
        view.update();
      }
      now += 200;
      view.update();
    };
    const across = (id: number) => sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft;
    const showing = () => container.dataset.columnsShowing;
    let changed = 0;
    for (let first = 1; first + 6 <= rows; first++) {
      // Rested on rows `first` up, half way across the chart: well away from either edge.
      scrollTo(0, topFor(first));
      settle();
      scrollTo(-((parseFloat(sheet.style.width) || 0) - narrow) / 2, topFor(first));
      settle();
      // The stitch nearest the middle of the box, in a row in view either side of the step.
      const ids = idsIn(first + 2).filter((id) => view.place(id) !== undefined);
      const id = ids.reduce((best, one) => (Math.abs(across(one) - narrow / 2) < Math.abs(across(best) - narrow / 2) ? one : best));
      const was = across(id);
      const columns = showing();
      const after: number[] = [];
      for (let cycle = 0; cycle < 4; cycle++) {
        scrollTo(scroller.scrollLeft, topFor(first + 1));
        settle();
        changed += Number(showing() !== columns);
        scrollTo(scroller.scrollLeft, topFor(first));
        settle();
        after.push(across(id));
      }
      // Never further than part of a cell the first time - a column it was in closing in on it from both sides opens on one - and nowhere after.
      expect(Math.abs(after[0] - was), `rows ${first} up`).toBeLessThan(cell);
      for (const at of after) expect(at, `rows ${first} up`).toBeCloseTo(after[0], 6);
    }
    // Columns did open and close.
    expect(changed).toBeGreaterThan(0);
    view.destroy();
  });

  it("comes back to just where it was after rows in view wander about and return, whatever the way", () => {
    const narrow = 6 * cell;
    // A box half way across a chart scrolled from the right, kept from coming to rest throughout - two fingers on it - so nothing is put right at rest.
    for (const seed of [1, 2, 3, 4, 5]) {
      const { scroller, sheet, container, scrollTo, touch } = scrollingBox(narrow, 200);
      scroller.style.direction = "rtl";
      Object.defineProperty(sheet, "offsetLeft", { get: () => narrow - (parseFloat(sheet.style.width) || 0) });
      Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(narrow, parseFloat(sheet.style.width) || 0) });
      const view = new TileView(container, scroller, sheet);
      view.show(content({ collapse: true }));
      const start = 2 + (seed % 3);
      scrollTo(0, topFor(start));
      now += 200;
      view.update();
      scrollTo(-((parseFloat(sheet.style.width) || 0) - narrow) / 2, topFor(start));
      now += 200;
      view.update();
      const ids = idsIn(start + 2).filter((id) => view.place(id) !== undefined);
      const where = () => ids.map((id) => [sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, view.place(id)!.y - scroller.scrollTop]);
      const was = where();
      touch("touchstart", 2);
      let random = seed;
      const next = () => (random = (random * 1103515245 + 12345) % 2147483648) / 2147483648;
      let first = start;
      for (let move = 0; move < 40; move++) {
        first = Math.min(rows - 6, Math.max(1, first + Math.round((next() - 0.5) * 6)));
        scrollTo(scroller.scrollLeft, topFor(first));
        // Now and then before the lines have got where they were going.
        const frames = Math.floor(next() * 12);
        for (let frame = 0; frame < frames; frame++) {
          now += 16;
          view.update();
        }
      }
      scrollTo(scroller.scrollLeft, topFor(start));
      for (let frame = 0; frame < 15; frame++) {
        now += 16;
        view.update();
      }
      where().forEach(([x, y], k) => {
        expect(x, `seed ${seed}, stitch ${ids[k]} across`).toBeCloseTo(was[k][0], 6);
        expect(y, `seed ${seed}, stitch ${ids[k]} down`).toBeCloseTo(was[k][1], 6);
      });
      touch("touchend", 0);
      view.destroy();
    }
  });

  it("moves the columns at once when the rows in view jump, or when asked for less motion", () => {
    const { first, id, other } = heldStitch();
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true }));
    scrollTo(0, topFor(1));
    now += 200;
    view.update();
    // From the bottom of the chart to the top, nothing in view before still in view: no easing.
    scrollTo(0, 0);
    now += 16;
    view.update();
    const top = idsIn(rows)[0];
    const jumped = view.place(top)!.x;
    now += 50;
    view.update();
    expect(view.place(top)!.x).toBe(jumped);
    view.destroy();

    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query: string) => ({ matches: query.includes("reduce") }),
    });
    try {
      const again = scrollingBox(wide, 200);
      const calm = new TileView(again.container, again.scroller, again.sheet);
      calm.show(content({ collapse: true, follow: id }));
      again.scrollTo(0, topFor(first));
      now += 200;
      calm.update();
      const was = calm.place(other)!.x - calm.place(id)!.x;
      again.scrollTo(again.scroller.scrollLeft, topFor(first + 1));
      now += 16;
      calm.update();
      // Moved all the way in the one frame.
      const moved = calm.place(other)!.x - calm.place(id)!.x;
      expect(moved).not.toBe(was);
      now += 50;
      calm.update();
      expect(calm.place(other)!.x - calm.place(id)!.x).toBe(moved);
      calm.destroy();
    } finally {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
  });

  it("tells of columns moved while the chart is drawn on the next frame, not in the middle of drawing it", () => {
    const { first, id } = heldStitch();
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    let told = 0;
    view.onMove = () => told++;
    // The chart drawn again as the columns change: telling it then would only have it drawn again, and again.
    scrollTo(scroller.scrollLeft, topFor(first + 1));
    now += 16;
    view.show(content({ collapse: true, follow: id }));
    expect(told).toBe(0);
    now += 16;
    view.update();
    expect(told).toBe(1);
    view.destroy();
  });

  it("moves the columns at once while painting is too slow to ease them, and eases again once it is quick", () => {
    const { first, id, other } = heldStitch();
    // Each tile takes this long to paint.
    let slow = 0;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () =>
        new Proxy({} as Record<string, unknown>, {
          get: (target, key: string) => (key === "restore" ? () => (now += slow) : key in target ? target[key] : () => {}),
          set: (target, key: string, value) => ((target[key] = value), true),
        }) as unknown as CanvasRenderingContext2D,
    );
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const gap = () => view.place(other)!.x - view.place(id)!.x;
    /** Up a row and back, a frame at a time: whether the first frame of each change moved the columns all the way. */
    const steps = () =>
      [first + 1, first].map((row) => {
        scrollTo(scroller.scrollLeft, topFor(row));
        now += 16;
        view.update();
        const at = gap();
        for (let frame = 0; frame < 15; frame++) {
          now += 16;
          view.update();
        }
        return gap() === at;
      });
    expect(steps()).toEqual([false, false]);
    slow = 20;
    steps();
    expect(steps()).toEqual([true, true]);
    // Quick again: easing comes back within a few changes, as the slow frames are forgotten.
    slow = 0;
    for (let round = 0; round < 5 && steps()[1]; round++);
    expect(steps()).toEqual([false, false]);
    view.destroy();
  });

  it("eases the columns still after a chart slow to paint anew as its columns moved: that was no frame of easing", () => {
    const { first, id, other } = heldStitch();
    let slow = 0;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () =>
        new Proxy({} as Record<string, unknown>, {
          get: (target, key: string) => (key === "restore" ? () => (now += slow) : key in target ? target[key] : () => {}),
          set: (target, key: string, value) => ((target[key] = value), true),
        }) as unknown as CanvasRenderingContext2D,
    );
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, follow: id }));
    scrollTo(0, topFor(first));
    now += 200;
    view.update();
    const gap = () => view.place(other)!.x - view.place(id)!.x;
    /** To each row in turn, a frame at a time: whether the first frame of each change moved the columns all the way. */
    const steps = (to: number[]) =>
      to.map((row) => {
        scrollTo(scroller.scrollLeft, topFor(row));
        now += 16;
        view.update();
        const at = gap();
        for (let frame = 0; frame < 15; frame++) {
          now += 16;
          view.update();
        }
        return gap() === at;
      });
    /*
     * Shown anew - in another wool, as it might be at another size - as the
     * box comes to other rows and their columns open: every tile in view
     * painted for the first time as it is, a tenth of a second each.
     */
    slow = 100;
    scrollTo(0, topFor(first + 1));
    now += 16;
    view.show(content({ collapse: true, follow: id, palette: { ...palette } }));
    slow = 0;
    for (let frame = 0; frame < 20; frame++) {
      now += 16;
      view.update();
    }
    expect(view.probe().cost).toBe(0);
    expect(steps([first, first + 1])).toEqual([false, false]);
    // Slow frames of columns moving count as they did: then they are moved at once.
    slow = 20;
    steps([first, first + 1]);
    expect(steps([first, first + 1])).toEqual([true, true]);
    view.destroy();
  });

  it("eases the columns by each frame's own time, however late in it they are got round to, and never back", () => {
    const { first, id, other } = heldStitch();
    type Step = { frame: number; late: number } | { between: number };
    /**
     * How far apart two stitches in a row are after each step, as the
     * columns ease to their places a row further up: a frame drawn for its
     * time, `frame` on, got round to `late` after that; or the chart brought
     * up to date between frames, `between` on, as a scroll does.
     */
    const easing = (steps: Step[]) => {
      const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
      const view = new TileView(container, scroller, sheet);
      view.show(content({ collapse: true, follow: id }));
      scrollTo(0, topFor(first));
      now += 200;
      view.update();
      const gap = () => view.place(other)!.x - view.place(id)!.x;
      const from = now;
      const gaps = [gap()];
      scrollTo(scroller.scrollLeft, topFor(first + 1));
      for (const step of steps) {
        if ("between" in step) {
          now = from + step.between;
          view.update();
        } else {
          now = from + step.frame + step.late;
          view.update(false, from + step.frame);
        }
        gaps.push(gap());
      }
      view.destroy();
      return gaps;
    };
    const frames = Array.from({ length: 12 }, (_, k) => 16 * (k + 1));
    const onTime = easing(frames.map((frame) => ({ frame, late: 0 })));
    const late = easing(frames.map((frame, k) => ({ frame, late: [2, 15, 3, 12, 8][k % 5] })));
    // The columns ease there over the frames, each frame's own time saying how far, however late it got round to them.
    expect(onTime[1]).not.toBeCloseTo(onTime[0], 3);
    expect(onTime.at(-1)).not.toBeCloseTo(onTime[1], 3);
    late.forEach((gap, k) => expect(gap, `frame ${k}`).toBeCloseTo(onTime[k], 6));
    // Brought up to date between frames, then a frame begun before that: it leaves them where they were, rather than take them back.
    const back = easing([{ frame: 16, late: 0 }, { between: 40 }, { frame: 32, late: 10 }, { frame: 48, late: 0 }]);
    expect(back[2]).not.toBeCloseTo(back[1], 3);
    expect(back[3]).toBeCloseTo(back[2], 6);
    const way = Math.sign(back.at(-1)! - back[0]);
    for (let k = 1; k < back.length; k++) expect(Math.sign(back[k] - back[k - 1]) * way, `step ${k}`).toBeGreaterThanOrEqual(0);
  });

  it("finds the stitch at a point by the columns as they are drawn", () => {
    const margin = 16;
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    scrollTo(0, topFor(3));
    now += 200;
    view.show(content({ collapse: true, margin }));
    // The layer is where the page puts it: at no offset here, the room for a join's arrow first.
    for (let row = 3; row <= 7; row++) {
      for (const id of idsIn(row)) {
        const { x, y } = view.place(id)!;
        expect(view.stitchAt(margin + x + cell / 2, y + cell / 2)).toBe(id);
      }
    }
    expect(view.stitchAt(margin - 4, (rows - 3) * cell + cell / 2)).toBeUndefined();
    view.destroy();
  });

  it("zooms about the column and row a point is in, a closed-up column for a closed-up column", () => {
    const { scroller, sheet, container, scrollTo } = scrollingBox(wide, 200);
    const view = new TileView(container, scroller, sheet);
    scrollTo(0, topFor(1));
    now += 200;
    view.show(content({ collapse: true }));
    const id = idsIn(3)[5];
    const x = view.place(id)!.x + 10;
    const y = view.place(id)!.y + 10;
    view.show(content({ collapse: true, cell: 32 }));
    // On screen where it was, in a box at the page's corner.
    const placed = view.zoomedTo(x, y, x - scroller.scrollLeft, y - scroller.scrollTop)!;
    expect(placed.x).toBeCloseTo(view.place(id)!.x + 8, 6);
    expect(placed.y).toBeCloseTo(view.place(id)!.y + 8, 6);
    expect(sheet.style.width).toBe(`${view.place(idsIn(1)[0])!.x + 32 + gutter(32)}px`);
    view.destroy();
  });

  describe("its rows", () => {
    /*
     * The same sweater with a band of short rows in it: rows 7 to 10 worked
     * over the right-hand half of the chart only, as the short rows at the
     * back of a neck are over part of the round. Over the left-hand half
     * they have no stitch - between the yoke below them and the top row, the
     * body's, above, which count as touching with what was knitted between
     * them left out. And the top row has none over the sleeves, where
     * nothing is above the yoke.
     */
    const band = [7, 8, 9, 10];
    const short = sceneOf(
      { ...layout, cells: new Map([...layout.cells].filter(([, at]) => !band.includes(at.row) || at.column <= layout.columns / 2)) },
      built.stitches,
      built.rounds,
    );
    const stitchesIn = (row: number) => Array.from(short.index.id.subarray(short.index.start[row], short.index.start[row + 1]));
    const shown = (change: Partial<TileContent> = {}) => content({ scene: short, collapse: true, ...change });
    /** The box, `height` tall, over the chart's left-hand edge and `top` down it, where the band has no stitch and the top row has. */
    const overLeft = (change: Partial<TileContent> = {}, height = 200, top = 0) => {
      const box = scrollingBox(300, height);
      box.scrollTo(0, top);
      const view = new TileView(box.container, box.scroller, box.sheet);
      now += 200;
      view.show(shown(change));
      return { ...box, view };
    };
    /** How far across the chart, as it is closed up now, a column of the band's is: the first from the left. */
    const bandAt = (view: TileView) => Math.min(...stitchesIn(band[0]).map((id) => view.place(id)!.x));
    const frames = (view: TileView, count: number, each?: () => void) => {
      for (let frame = 0; frame < count; frame++) {
        now += 16;
        view.update();
        each?.();
      }
    };

    it("closes up the rows no column on screen has a stitch in, between two that have, the sheet as tall as the rest", () => {
      const { scroller, sheet, container, scrollTo, view } = overLeft();
      expect(container.dataset.rows).toBe(String(rows));
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      expect(sheet.style.height).toBe(`${(rows - band.length) * cell}px`);
      // The top row straight on the yoke's last, the band's stitches nowhere to be seen.
      for (const id of stitchesIn(rows)) expect(view.place(id)!.y).toBe(0);
      for (let row = 1; row < band[0]; row++) {
        for (const id of stitchesIn(row)) expect(view.place(id)!.y).toBe((rows - band.length - row) * cell);
      }
      for (const row of band) for (const id of stitchesIn(row)) expect(view.cellOnSheet(id)).toBeUndefined();

      /*
       * Along to where the band is worked: it opens, a block of rows at
       * once. The box at the top of the scroll, the chart's top stays at the
       * box's with the top row, and the rows below the band go down the box
       * by as much, there to scroll to.
       */
      const middle = stitchesIn(5)[0];
      const top = stitchesIn(rows)[0];
      const was = view.place(middle)!.y - scroller.scrollTop;
      scrollTo(bandAt(view), 0);
      frames(view, 12, () => expect(view.place(top)!.y - scroller.scrollTop).toBeCloseTo(0, 6));
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(view.place(middle)!.y - scroller.scrollTop).toBeCloseTo(was + band.length * cell, 6);
      now += 400;
      view.update();
      expect(sheet.style.height).toBe(`${rows * cell}px`);
      expect(scroller.scrollTop).toBe(0);
      expect(view.place(middle)!.y - scroller.scrollTop).toBeCloseTo(was + band.length * cell, 6);
      for (let row = 1; row <= rows; row++) {
        for (const id of stitchesIn(row)) expect(view.place(id)!.y).toBe((rows - row) * cell);
      }
      view.destroy();
    });

    it("leaves as paper the rows with nothing beyond them on screen that is knitted into what is before them", () => {
      // A box eight rows tall, so the yoke under the band is in view from the chart's top, and its columns open.
      const { scroller, sheet, container, scrollTo, view } = overLeft({}, 8 * cell);
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      // Over a sleeve's columns, where the top row - the body's - has no stitch, nor has the band: only the yoke.
      const topColumns = new Set(stitchesIn(rows).map((id) => short.columnOf[id]));
      const yoke = stitchesIn(6).filter((id) => !topColumns.has(short.columnOf[id]) && short.columnOf[id] > layout.columns / 2);
      expect(yoke.length).toBeGreaterThanOrEqual(8);
      const leftmost = () => Math.min(...yoke.map((id) => view.place(id)!.x));
      scrollTo(leftmost(), 0);
      frames(view, 12);
      now += 400;
      view.update();
      scrollTo(leftmost(), scroller.scrollTop);
      frames(view, 12);
      now += 400;
      view.update();
      // Every row shows: the band and the top row are paper over the yoke's last, with nothing above them on screen.
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(sheet.style.height).toBe(`${rows * cell}px`);
      for (const id of yoke) expect(view.place(id)!.y).toBe((rows - 6) * cell);

      // Two columns along, the top row has a stitch on screen, over an underarm, and none below it there: still nothing either side of the band.
      scrollTo(leftmost() - 2 * cell, scroller.scrollTop);
      frames(view, 12);
      expect(container.dataset.rowsShowing).toBe(String(rows));
      // On to a column of the body's back, past the sleeve, its top row knitted - through the band - into the yoke under it: the band is between the two, and closes.
      const yokeColumns = new Set(stitchesIn(6).map((id) => short.columnOf[id]));
      const sleeve = Math.max(...yoke.map((id) => short.columnOf[id]));
      const back = stitchesIn(rows).filter((id) => yokeColumns.has(short.columnOf[id]) && short.columnOf[id] > sleeve);
      expect(back.length).toBeGreaterThan(0);
      scrollTo(Math.max(...back.map((id) => view.place(id)!.x)), scroller.scrollTop);
      frames(view, 12);
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      view.destroy();
    });

    it("at the top of the scroll, keeps the chart's top at the box's as the rows ease to their new places, before the stitch being worked, which goes down with the rows under them", () => {
      // A stitch of the yoke's last row, three columns short of the band's.
      const edge = Math.max(...stitchesIn(band[0]).map((id) => short.columnOf[id]));
      const follow = stitchesIn(6).find((id) => short.columnOf[id] === edge + 3)!;
      const { scroller, container, writes, scrollTo, view } = overLeft({ follow });
      const onScreen = () => ({ x: view.place(follow)!.x - scroller.scrollLeft, y: view.place(follow)!.y - scroller.scrollTop });
      // The box with the stitch three columns from its right-hand edge, the band's columns just past it: closed up.
      scrollTo(view.place(follow)!.x + 3 * cell - 300, 0);
      frames(view, 12);
      now += 400;
      view.update();
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      const held = onScreen();
      writes.length = 0;

      // Two columns on, the band's first are in the box: it opens above the stitch, over the next frames, the chart's top at the box's all the while.
      scrollTo(scroller.scrollLeft + 2 * cell, 0);
      const downs: number[] = [];
      frames(view, 8, () => {
        expect(view.place(stitchesIn(rows)[0])!.y - scroller.scrollTop).toBeCloseTo(0, 6);
        downs.push(onScreen().y);
      });
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(new Set(downs).size).toBeGreaterThan(1);
      // At rest, the layer goes back to the sheet's edge and the box is scrolled once to match, across for the columns the band's rows opened, and not down: nothing moves.
      now += 400;
      view.update();
      expect(writes.filter((write) => write.startsWith("top"))).toEqual([]);
      expect(onScreen().x).toBeCloseTo(held.x - 2 * cell, 6);
      expect(onScreen().y).toBeCloseTo(held.y + band.length * cell, 6);
      expect(container.querySelector<HTMLElement>(".chart-layer")!.style.transform).toBe("");
      view.destroy();
    });

    it("opens its rows about the row under a finger on the chart, whatever stitch is being worked", () => {
      // As above, the stitch being worked in the yoke's last row; and a finger on the top row, over it.
      const edge = Math.max(...stitchesIn(band[0]).map((id) => short.columnOf[id]));
      const follow = stitchesIn(6).find((id) => short.columnOf[id] === edge + 3)!;
      const under = stitchesIn(rows).find((id) => short.columnOf[id] === edge + 3)!;
      const { scroller, sheet, container, writes, scrollTo, touch, view } = overLeft({ follow });
      scrollTo(view.place(follow)!.x + 3 * cell - 300, 0);
      frames(view, 12);
      now += 400;
      view.update();
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      const onSheet = (id: number) => view.place(id)!.y;
      const [held, from] = [onSheet(under), onSheet(follow)];
      writes.length = 0;
      touch("touchstart", 1, { x: view.place(under)!.x + cell / 2, y: held + cell / 2 });

      // Two columns on, the band opens: under the finger's row, which stays where it is on the sheet, the yoke going down the box.
      expect(sheet.style.height).toBe(`${(rows - band.length) * cell}px`);
      scrollTo(scroller.scrollLeft + 2 * cell, 0);
      frames(view, 12, () => expect(onSheet(under)).toBeCloseTo(held, 6));
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(onSheet(follow) - from).toBeCloseTo(band.length * cell, 6);
      expect(writes).toEqual([]);
      // The sheet keeps its size while the finger is down: the chart's foot, pushed down past it, is caught up with the end of the scroll as the box nears it.
      expect(sheet.style.height).toBe(`${(rows - band.length) * cell}px`);
      // Lifted and at rest, nothing has moved on screen.
      const onScreen = [under, follow].map((id) => onSheet(id) - scroller.scrollTop);
      touch("touchend", 0);
      now += 400;
      view.update();
      [under, follow].forEach((id, k) => expect(onSheet(id) - scroller.scrollTop).toBeCloseTo(onScreen[k], 6));
      view.destroy();
    });

    it("has the chart back as it was when a finger pans off the band and back, its top at the box's all the way at the top of the scroll", () => {
      /*
       * As a knitter did at a neck, the other way up: the box at the chart's
       * top, the band open under the top row, and a finger on the yoke below
       * the band. Panned along until the band's columns leave the box, the
       * band closes - between the finger and the chart's top, which stays at
       * the box's, the box at the top of its scroll, the yoke coming up the
       * box under the finger instead - and panned back, it opens again, and
       * the chart is as it was: worked out from where the finger came down,
       * not from where it has been.
       */
      const first = Math.max(...stitchesIn(band[0]).map((id) => short.columnOf[id]));
      const under = stitchesIn(5).find((id) => short.columnOf[id] === first + 4)!;
      const { scroller, sheet, container, writes, scrollTo, touch, view } = overLeft({}, 8 * cell);
      // At rest with the band's first two columns at the box's right-hand edge: open.
      for (let pass = 0; pass < 2; pass++) {
        scrollTo(bandAt(view) + 2 * cell - 300, 0);
        frames(view, 12);
        now += 400;
        view.update();
      }
      expect(container.dataset.rowsShowing).toBe(String(rows));
      const drawn = () => {
        const at: string[] = [`${container.dataset.columnsShowing}|${container.dataset.rowsShowing}|${sheet.style.height}`];
        for (let row = 1; row <= rows; row++) {
          for (const id of stitchesIn(row)) at.push(`${id}:${Math.round((view.place(id)!.x - scroller.scrollLeft) * 1e4) / 1e4},${Math.round((view.place(id)!.y - scroller.scrollTop) * 1e4) / 1e4}`);
        }
        return at;
      };
      const was = drawn();
      const held = view.place(under)!;
      const top = stitchesIn(rows).find((id) => short.columnOf[id] === first + 4)!;
      expect(view.place(top)!.y).toBe(0);
      const from = scroller.scrollLeft;
      writes.length = 0;
      touch("touchstart", 1, { x: held.x + cell / 2, y: held.y + cell / 2 });

      // Off the band, a cell a frame: it closes, the chart's top at the box's all the while.
      for (let step = 1; step <= 4; step++) {
        scrollTo(from - step * cell, 0);
        frames(view, 3, () => {
          expect(view.place(under)!.x).toBeCloseTo(held.x, 6);
          expect(view.place(top)!.y).toBeCloseTo(0, 6);
        });
      }
      frames(view, 12);
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      // The yoke has come up the box under the finger, by as much as the band is tall: no paper above the chart's top.
      expect(view.place(top)!.y).toBeCloseTo(0, 6);
      expect(view.place(under)!.y).toBeCloseTo(held.y - band.length * cell, 6);

      // And back: as it was, to the pixel, with nothing set on the box.
      for (let step = 3; step >= 0; step--) {
        scrollTo(from - step * cell, 0);
        frames(view, 3, () => expect(view.place(top)!.y).toBeCloseTo(0, 6));
      }
      frames(view, 12);
      expect(drawn()).toEqual(was);
      expect(writes).toEqual([]);
      touch("touchend", 0);
      now += 400;
      view.update();
      expect(drawn()).toEqual(was);
      view.destroy();
    });

    it("shows no paper above the chart's top under a finger at the top of the scroll as the band closes, and lifted there, nothing moves", () => {
      const first = Math.max(...stitchesIn(band[0]).map((id) => short.columnOf[id]));
      const under = stitchesIn(5).find((id) => short.columnOf[id] === first + 4)!;
      const top = stitchesIn(rows).find((id) => short.columnOf[id] === first + 4)!;
      const { scroller, container, scrollTo, touch, view } = overLeft({}, 8 * cell);
      for (let pass = 0; pass < 2; pass++) {
        scrollTo(bandAt(view) + 2 * cell - 300, 0);
        frames(view, 12);
        now += 400;
        view.update();
      }
      const held = view.place(under)!;
      touch("touchstart", 1, { x: held.x + cell / 2, y: held.y + cell / 2 });
      scrollTo(scroller.scrollLeft - 4 * cell, 0);
      frames(view, 14);
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      const onScreen = (id: number) => view.place(id)!.y - scroller.scrollTop;
      expect(onScreen(top)).toBeCloseTo(0, 6);
      expect(onScreen(under)).toBeCloseTo(held.y - band.length * cell, 6);
      // Lifted there: nothing to ease back, and nothing moves, at rest or on the way.
      touch("touchend", 0);
      frames(view, 12, () => {
        expect(onScreen(top)).toBeCloseTo(0, 6);
        expect(onScreen(under)).toBeCloseTo(held.y - band.length * cell, 6);
      });
      now += 400;
      view.update();
      expect(onScreen(top)).toBeCloseTo(0, 6);
      expect(onScreen(under)).toBeCloseTo(held.y - band.length * cell, 6);
      view.destroy();
    });

    for (const finger of [false, true]) {
      it(`keeps the chart's foot at the box's at the foot of the scroll as the band opens and closes above it, ${finger ? "a finger panning" : "flung"} across: what is above goes up and down instead`, () => {
        /*
         * At the foot of the scroll - near enough, short of it by less than
         * a cell, as a finger drawn across the box leaves it a pixel or two
         * off - over the chart's left-hand edge, where the band has no
         * stitch and is closed.
         */
        const [height, off] = [200, 10];
        const closed = (rows - band.length) * cell;
        const { scroller, sheet, container, writes, scrollTo, touch, view } = overLeft({}, height, closed - height);
        now += 400;
        view.update();
        scrollTo(scroller.scrollLeft, closed - height - off);
        frames(view, 2);
        now += 400;
        view.update();
        expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
        const foot = stitchesIn(1)[0];
        // How far the chart's foot is below the box's foot: the foot of its bottom row.
        const bottom = () => view.place(foot)!.y + cell - scroller.scrollTop - height;
        expect(Math.abs(bottom() - off)).toBeLessThan(0.5);
        const under = stitchesIn(5).find((id) => view.place(id)!.x - scroller.scrollLeft > cell && view.place(id)!.x - scroller.scrollLeft < 300 - cell)!;
        const along = scroller.scrollLeft;
        writes.length = 0;
        if (finger) touch("touchstart", 1, { x: view.place(under)!.x + cell / 2, y: view.place(under)!.y + cell / 2 });
        // Along onto the band's columns, a cell a frame, and back: it opens, and closes again.
        const to = bandAt(view) + 2 * cell - 300;
        const steps = Math.ceil(Math.abs(to - along) / cell);
        const opened: boolean[] = [];
        for (const way of [1, -1]) {
          for (let step = 1; step <= steps; step++) {
            const k = way > 0 ? step : steps - step;
            scrollTo(along + ((to - along) * k) / steps, scroller.scrollTop);
            // To the pixel as the rows ease, the layer easing with them.
            frames(view, 3, () => expect(Math.abs(bottom() - off), `${way > 0 ? "on" : "back"} ${step}`).toBeLessThan(1));
            opened.push(container.dataset.rowsShowing === String(rows));
          }
          frames(view, 12, () => expect(Math.abs(bottom() - off)).toBeLessThan(1));
        }
        expect(opened).toContain(true);
        expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
        // Lifted, or come to rest: the box still as far from the foot of its scroll, the chart's foot as far past the box's.
        if (finger) touch("touchend", 0);
        now += 400;
        view.update();
        expect(Math.abs(bottom() - off)).toBeLessThan(0.5);
        expect(Math.abs(scroller.scrollTop - (parseFloat(sheet.style.height) - height - off))).toBeLessThan(0.5);
        view.destroy();
      });
    }

    it("keeps the chart's top at the top of the scroll when rows open between it and a finger, and catches it up there as the box goes back up", () => {
      /*
       * The box at the chart's top, over its left-hand edge, where the band
       * has no stitch and is closed; a finger on the yoke under it. Panned
       * along onto the band's columns, the band opens between the finger
       * and the chart's top - which, held by the finger, went on up past
       * the top of the sheet, out of reach while the finger was down.
       */
      const { scroller, sheet, container, writes, scrollTo, touch, view } = overLeft({}, 200, 0);
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      const top = stitchesIn(rows)[0];
      const under = stitchesIn(5).find((id) => view.place(id)!.x - scroller.scrollLeft > cell && view.place(id)!.x - scroller.scrollLeft < 300 - cell)!;
      const down = (id: number) => view.place(id)!.y - scroller.scrollTop;
      const [held, along] = [down(under), scroller.scrollLeft];
      writes.length = 0;
      touch("touchstart", 1, { x: view.place(under)!.x + cell / 2, y: view.place(under)!.y + cell / 2 });
      // Onto the band: it opens, and with the box at the top, the chart's top stays at the box's, the yoke going down the box.
      scrollTo(bandAt(view) + 2 * cell - 300, 0);
      frames(view, 14);
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(down(top)).toBeCloseTo(0, 6);
      expect(down(under)).toBeCloseTo(held + band.length * cell, 6);
      // Down to the foot of the scroll and back up, a few pixels at a time: the chart going the way the finger does, its top at the box's at the top and its foot at the box's at the foot.
      const range = parseFloat(sheet.style.height) - 200;
      expect(range).toBeGreaterThan(0);
      const foot = stitchesIn(1)[0];
      for (const way of [1, -1]) {
        let was = down(under);
        for (let k = 1; k * 10 <= range; k++) {
          scrollTo(scroller.scrollLeft, scroller.scrollTop + way * 10);
          now += 16;
          view.update();
          if (way > 0) expect(down(under)).toBeLessThanOrEqual(was + 1e-6);
          else expect(down(under)).toBeGreaterThanOrEqual(was - 1e-6);
          was = down(under);
        }
        if (way > 0) {
          scrollTo(scroller.scrollLeft, range);
          now += 16;
          view.update();
          expect(down(foot) + cell).toBeCloseTo(200, 6);
        }
      }
      scrollTo(scroller.scrollLeft, 0);
      now += 16;
      view.update();
      expect(down(top)).toBeCloseTo(0, 6);
      // Back off the band where the finger came down: closed, and the chart as it was.
      scrollTo(along, 0);
      frames(view, 14);
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      expect(down(under)).toBeCloseTo(held, 6);
      expect(down(top)).toBeCloseTo(0, 6);
      expect(writes).toEqual([]);
      view.destroy();
    });

    it("keeps the chart's top out of the box as rows close between it and what is held", () => {
      // Over the band's columns, half a row down from the chart's top: every row open, the band in view.
      const { scroller, sheet, container, scrollTo, view } = overLeft();
      scrollTo(bandAt(view), 0);
      frames(view, 12);
      now += 400;
      view.update();
      scrollTo(scroller.scrollLeft, cell / 2);
      frames(view, 2);
      now += 400;
      view.update();
      expect(container.dataset.rowsShowing).toBe(String(rows));
      // Back off the band: it closes above the yoke's rows in the middle of the box, and would bring the chart's top down into it.
      const top = stitchesIn(rows).find((id) => short.columnOf[id] > layout.columns / 2)!;
      scrollTo(scroller.scrollLeft - 8 * cell, cell / 2);
      frames(view, 12, () => expect(view.place(top)!.y - scroller.scrollTop).toBeLessThanOrEqual(1e-6));
      expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
      // No gap above the chart, and none at rest.
      const above = view.place(top)!.y - scroller.scrollTop;
      now += 400;
      view.update();
      expect(scroller.scrollTop).toBeGreaterThanOrEqual(0);
      expect(view.place(top)!.y - scroller.scrollTop).toBeCloseTo(above, 6);
      expect(sheet.style.height).toBe(`${(rows - band.length) * cell}px`);
      view.destroy();
    });

    it("keeps the chart's bottom at the box's when rows open over a box at the bottom", () => {
      /** The box `height` tall at the chart's bottom, the band closed up; then along to the band's columns. */
      const opening = (height: number) => {
        const closed = (rows - band.length) * cell;
        const { scroller, container, scrollTo, view } = overLeft({}, height, Math.max(0, closed - height));
        expect(container.dataset.rowsShowing).toBe(String(rows - band.length));
        const low = stitchesIn(2)[0];
        const was = view.place(low)!.y - scroller.scrollTop;
        scrollTo(bandAt(view), scroller.scrollTop);
        frames(view, 15);
        expect(container.dataset.rowsShowing).toBe(String(rows));
        now += 400;
        view.update();
        const result = { low: view.place(low)!.y - scroller.scrollTop - was, bottom: rows * cell - scroller.scrollTop - height };
        view.destroy();
        return result;
      };
      // The band opening above a box all the way down the chart: the bottom stays where it is, and what is in the box.
      expect(opening(5 * cell)).toEqual({ low: 0, bottom: 0 });
      // In a box ten rows tall the whole chart fitted, with paper under it, and the box had nowhere to scroll: opened, a row taller than the box, the chart fills it to its foot.
      expect(opening(10 * cell).bottom).toBeCloseTo(0, 6);
    });

    it("never closes up everything, even with the box off the chart", () => {
      const { container, scrollTo, view } = overLeft();
      // Far past the chart's bottom left, as a fling might take a box whose sheet is still large: the lines nearest it show.
      scrollTo(-5000, 5000);
      frames(view, 1);
      expect(Number(container.dataset.rowsShowing)).toBeGreaterThan(0);
      expect(Number(container.dataset.columnsShowing)).toBeGreaterThan(0);
      // And zoomed out from there, the old scroll past the new chart's edge.
      scrollTo(0, 0);
      now += 200;
      view.update();
      view.show(shown({ cell: 8 }));
      expect(Number(container.dataset.rowsShowing)).toBeGreaterThan(0);
      expect(Number(container.dataset.columnsShowing)).toBeGreaterThan(0);
      view.destroy();
    });

    it("finds the stitch at a point with rows closed up, and none of a row closed", () => {
      const { view } = overLeft();
      for (let row = 1; row <= rows; row++) {
        if (band.includes(row)) continue;
        for (const id of stitchesIn(row)) {
          const at = view.cellOnSheet(id);
          // A stitch whose column is closed up is nowhere either.
          if (at) expect(view.stitchAt(at.x + cell / 2, at.y + cell / 2)).toBe(id);
        }
      }
      // Where the top row meets the yoke's last, either side of the band closed between them, is one or the other.
      const top = stitchesIn(rows)[0];
      const { x, y } = view.place(top)!;
      expect(view.stitchAt(x + cell / 2, y + cell - 1)).toBe(top);
      expect(short.rowOf[view.stitchAt(x + cell / 2, y + cell + 1)!]).toBe(band[0] - 1);
      view.destroy();
    });

    it("zooms about the row a point is in, laying out at once the rows the box needs at the new size", () => {
      const { scroller, sheet, container, scrollTo, view } = overLeft();
      const id = stitchesIn(5).find((one) => Math.abs(view.place(one)!.x - scroller.scrollLeft) < 1)!;
      const point = { x: view.place(id)!.x + 10, y: view.place(id)!.y + 10 };
      const screen = { x: point.x - scroller.scrollLeft, y: point.y - scroller.scrollTop };
      // Zoomed out, twice as many rows in view and more than twice the columns on screen, the band's among them: it opens.
      view.show(shown({ cell: 10 }));
      const placed = view.zoomedTo(point.x, point.y, screen.x, screen.y)!;
      expect(placed.x).toBeCloseTo(view.place(id)!.x + 2.5, 6);
      expect(placed.y).toBeCloseTo(view.place(id)!.y + 2.5, 6);
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(sheet.style.height).toBe(`${rows * 10}px`);
      // Scrolled to put the point back: nothing more opens or closes, and nothing moves.
      scrollTo(placed.x - screen.x, placed.y - screen.y);
      frames(view, 1);
      expect(container.dataset.rowsShowing).toBe(String(rows));
      expect(view.place(id)!.x + 2.5).toBeCloseTo(placed.x, 6);
      expect(view.place(id)!.y + 2.5).toBeCloseTo(placed.y, 6);
      expect(container.querySelector<HTMLElement>(".chart-layer")!.style.transform).toBe("");
      view.destroy();
    });
  });
});

describe("where the box goes as lines open and close", () => {
  const cell = 10;
  // A chart long beside the box, as a sweater's is.
  const lines = 200;
  /** Lines all a cell wide but those in `shut`, from line `lines` at the near edge to line 1 at the far one. */
  const laid = (shut: (line: number) => boolean): Places => {
    const start = new Float64Array(lines + 2);
    const size = new Float64Array(lines + 2);
    let at = 0;
    for (let line = lines + 1; line >= 0; line--) {
      start[line] = at;
      size[line] = line >= 1 && line <= lines && !shut(line) ? cell : 0;
      at += size[line];
    }
    return { start, size };
  };

  it("opens a block of lines out both ways in view, by more on the side the box is further from, and changes that share as gradually as the box moves", () => {
    // Fourteen lines side by side, shut, then open; a box twenty cells long.
    const block = (line: number) => line >= 95 && line <= 108;
    const rest = laid(block);
    const open = laid(() => false);
    const size = 20 * cell;
    const room = rest.start[0] - size;
    const width = 14 * cell;
    // The block's place on the chart while shut.
    const point = rest.start[108];
    const shares: { across: number; left: number }[] = [];
    // Clear of the pixel at either end, which counts as at it.
    for (let box = 2; box <= room - 2; box += 5) {
      const part = (box - 1) / (room - 2);
      const now = along(rest, open, part, size, 0, 0, 1, cell);
      // What was left of the block moves left by as much as the box moves on along the chart: that share of it opened to the left.
      shares.push({ across: point - box, left: (now - box) / width });
    }
    // Well left of the box, all of it opens to the left; well right, all to the right; never more than all, nor less than none.
    expect(shares[shares.length - 1].left).toBeGreaterThan(0.95);
    expect(shares[0].left).toBeLessThan(0.05);
    for (const { left } of shares) {
      expect(left).toBeGreaterThanOrEqual(-1e-9);
      expect(left).toBeLessThanOrEqual(1 + 1e-9);
    }
    // The further along the box is, the more of it opens to the left: never back the other way.
    shares.forEach((share, k) => k > 0 && expect(share.left).toBeGreaterThanOrEqual(shares[k - 1].left - 1e-9));
    // And from mostly one way to mostly the other over half the box or more, not as the box passes a line.
    const mostlyRight = shares.filter((share) => share.left <= 0.2).map((share) => share.across);
    const mostlyLeft = shares.filter((share) => share.left >= 0.8).map((share) => share.across);
    expect(Math.min(...mostlyRight) - Math.max(...mostlyLeft)).toBeGreaterThanOrEqual(size / 2);
  });
});

describe("how far lines reach, worked out ahead", () => {
  // Lines of 16px with every third closed up, laid out along themselves and along those with every fifth closed instead.
  const placesOf = (closed: (line: number) => boolean): Places => {
    const lines = 60;
    const start = new Float64Array(lines + 2);
    const size = new Float64Array(lines + 2);
    let at = 0;
    for (let line = lines; line >= 1; line--) {
      start[line] = at;
      size[line] = closed(line) ? 0 : 16;
      at += size[line];
    }
    start[0] = at;
    return { start, size };
  };
  const ref = placesOf((line) => line % 5 === 0);
  const places = placesOf((line) => line % 3 === 0);

  it("is just as far, before every place along the lines, as counting them one by one", () => {
    const ahead = new Reach(ref, places, 120);
    for (let at = -200; at <= ref.start[0] + 200; at += 7.3) expect(ahead.before(at)).toBeCloseTo(reach(ref, places, at, 120), 6);
  });

  it("finds the place they reach a length before, the other way", () => {
    const ahead = new Reach(ref, places, 120);
    for (let at = 0; at <= ref.start[0]; at += 11.1) {
      const length = reach(ref, places, at, 120);
      if (length > 0) expect(reach(ref, places, ahead.where(length), 120)).toBeCloseTo(length, 6);
    }
  });
});
