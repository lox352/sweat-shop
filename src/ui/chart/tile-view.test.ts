import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { layOutSweater } from "../../reading/layout";
import { sceneOf } from "./chart-scene";
import { defaultColours, gutter } from "./chart-painter";
import { type Box, PlaceChart } from "./place";
import { TileView, type TileContent, tileSize } from "./tile-view";
import { testSweater } from "../../compiler/engine/test-sweater";
import type { Palette } from "../../reading/palette";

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
  // Its size as it is now: changed by whatever would change the box's.
  const size = { width, height };
  Object.defineProperty(scroller, "clientWidth", { get: () => size.width });
  Object.defineProperty(scroller, "clientHeight", { get: () => size.height });
  Object.defineProperty(scroller, "scrollLeft", { value: 0, writable: true, configurable: true });
  Object.defineProperty(scroller, "scrollTop", { value: 0, writable: true, configurable: true });
  return { scroller, sheet, container, size };
};

// Kept the same between renders, as the chart's memos keep them: a new one is a change to repaint for.
const hatch: [number, number][] = [];
const onHold: Set<number>[] = [];
const content = (change: Partial<TileContent> = {}): TileContent => ({
  scene,
  cell: 40,
  palette,
  progress: 0,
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
    view.show(content({ progress: top - 1 }));
    painted = [];
    view.show(content({ progress: top }));
    expect(painted).toEqual([]);
    // And where it ends, at the left, in the box: the tile over it, at the top, and not the one beside it along the row.
    const end = scene.index.id[scene.index.start[layout.rows + 1] - 1];
    view.show(content({ progress: end - 1 }));
    painted = [];
    view.show(content({ progress: end }));
    expect(painted).toHaveLength(1);
    expect(painted[0].endsWith("|0")).toBe(true);
    painted = [];
    // A zoom changes the room left of the chart too: every tile is painted from the chart's new left edge.
    view.show(content({ progress: end, cell: 32, margin: 16 }));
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
  const { scroller, sheet, container, size } = box(width, height);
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
  const touch = (type: string, fingers: number) => {
    const event = new Event(type);
    Object.defineProperty(event, "touches", { value: { length: fingers } });
    scroller.dispatchEvent(event);
  };
  return { scroller, sheet, container, size, writes, scrollTo, touch };
};

const idsIn = (row: number) => Array.from(scene.index.id.subarray(scene.index.start[row], scene.index.start[row + 1]));

describe("the chart on tiles, closed up", () => {
  const { rows } = layout;
  const cell = 40;
  const narrow = 6 * cell;
  const topFor = (first: number) => (rows - first - 4) * cell;
  let now = 0;

  beforeEach(() => {
    painted = [];
    now = 1000;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => context() as unknown as CanvasRenderingContext2D);
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  /** The box as places are worked out for it here (see place): scrolled from the right, with no padding. */
  const boxOf = (width: number, height: number, size = cell): Box => ({
    cell: size,
    across: { size: width, near: 0, far: gutter(size), home: 1 },
    down: { size: height, near: 0, far: 0, home: 0 },
  });
  /** How many columns and rows show. */
  const showing = (view: TileView) => `${view.probe().columnsShowing}x${view.probe().rowsShowing}`;

  /** A box six stitches wide, scrolled from the right, half way across the chart with rows `start` to `start` + 4 in it. */
  const half = (start: number, change: Partial<TileContent> = {}) => {
    const made = scrollingBox(narrow, 200);
    const { scroller, sheet, container, scrollTo } = made;
    scroller.style.direction = "rtl";
    Object.defineProperty(sheet, "offsetLeft", { get: () => scroller.clientWidth - (parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollWidth", { get: () => Math.max(scroller.clientWidth, parseFloat(sheet.style.width) || 0) });
    Object.defineProperty(scroller, "scrollHeight", { get: () => Math.max(scroller.clientHeight, parseFloat(sheet.style.height) || 0) });
    const view = new TileView(container, scroller, sheet);
    view.show(content({ collapse: true, ...change }));
    const rest = () => {
      for (let frame = 0; frame < 3; frame++) {
        now += 200;
        view.update();
      }
    };
    rest();
    scrollTo(0, topFor(start));
    rest();
    scrollTo(-((parseFloat(sheet.style.width) || 0) - narrow) / 2, scroller.scrollTop);
    rest();
    const frames = (count: number) => {
      for (let frame = 0; frame < count; frame++) {
        now += 16;
        view.update();
      }
    };
    return { ...made, view, rest, frames };
  };

  it("comes back to just where it was by the way it went, whatever opened and closed on the way, a finger on it throughout", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { scroller, sheet, view, scrollTo, touch, frames } = half(2 + (seed % 3));
      const ids = idsIn(2 + (seed % 3) + 2).filter((id) => view.cellOnSheet(id) !== undefined);
      expect(ids.length).toBeGreaterThan(0);
      const where = () => ids.map((id) => [sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, view.place(id)!.y - scroller.scrollTop]);
      const was = where();
      const place = view.probe().place;
      touch("touchstart", 1);
      let random = seed;
      const next = () => (random = (random * 1103515245 + 12345) % 2147483648) / 2147483648;
      // There: across and up and down by turns, now and then before the lines have got where they were going.
      const stops: [number, number][] = [[scroller.scrollLeft, scroller.scrollTop]];
      for (let move = 0; move < 30; move++) {
        const [left, top] = stops[stops.length - 1];
        const to: [number, number] = [Math.min(-40, Math.max(-(scroller.scrollWidth - narrow) + 40, left + Math.round((next() - 0.5) * 300))), Math.min(scroller.scrollHeight - 240, Math.max(40, top + Math.round((next() - 0.5) * 240)))];
        stops.push(to);
        scrollTo(...to);
        frames(Math.floor(next() * 12));
      }
      // And back by the same stops.
      for (let k = stops.length - 2; k >= 0; k--) {
        scrollTo(...stops[k]);
        frames(Math.floor(next() * 12));
      }
      frames(15);
      where().forEach(([x, y], k) => {
        expect(x, `seed ${seed}, stitch ${ids[k]} across`).toBeCloseTo(was[k][0], 6);
        expect(y, `seed ${seed}, stitch ${ids[k]} down`).toBeCloseTo(was[k][1], 6);
      });
      expect(view.probe().place!.column.line + view.probe().place!.column.part).toBeCloseTo(place!.column.line + place!.column.part, 6);
      expect(view.probe().place!.row.line + view.probe().place!.row.part).toBeCloseTo(place!.row.line + place!.row.part, 6);
      touch("touchend", 0);
      view.destroy();
    }
  });

  it("and with the box come to rest at every stop, the sheet taking the chart's size each time", () => {
    for (const seed of [6, 7, 8]) {
      const { scroller, sheet, view, scrollTo, rest } = half(2 + (seed % 3));
      const ids = idsIn(2 + (seed % 3) + 2).filter((id) => view.cellOnSheet(id) !== undefined);
      const where = () => ids.map((id) => [sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, view.place(id)!.y - scroller.scrollTop]);
      const was = where();
      const place = view.probe().place!;
      let random = seed;
      const next = () => (random = (random * 1103515245 + 12345) % 2147483648) / 2147483648;
      // Each leg as far as the scroll goes from where the last rest left it: a rest moves the scroll, never the chart.
      const legs: [number, number][] = [];
      for (let move = 0; move < 12; move++) {
        const leg: [number, number] = [Math.round((next() - 0.5) * 200), Math.round((next() - 0.5) * 160)];
        const to: [number, number] = [scroller.scrollLeft + leg[0], scroller.scrollTop + leg[1]];
        // Kept clear of the chart's edges, where a leg is stopped short and has no way back.
        if (to[0] > -60 || to[0] < -(scroller.scrollWidth - narrow) + 60 || to[1] < 60 || to[1] > scroller.scrollHeight - 260) continue;
        legs.push(leg);
        scrollTo(...to);
        rest();
      }
      for (let k = legs.length - 1; k >= 0; k--) {
        scrollTo(scroller.scrollLeft - legs[k][0], scroller.scrollTop - legs[k][1]);
        rest();
      }
      where().forEach(([x, y], k) => {
        // To the part of a pixel a scroll can't make up at rest.
        expect(Math.abs(x - was[k][0]), `seed ${seed}, stitch ${ids[k]} across`).toBeLessThan(1);
        expect(Math.abs(y - was[k][1]), `seed ${seed}, stitch ${ids[k]} down`).toBeLessThan(1);
      });
      // And the place itself just where it was: a rest takes up the part of a pixel, and leaves the place alone.
      expect(view.probe().place!.column.line + view.probe().place!.column.part, `seed ${seed}`).toBeCloseTo(place.column.line + place.column.part, 6);
      expect(view.probe().place!.row.line + view.probe().place!.row.part, `seed ${seed}`).toBeCloseTo(place.row.line + place.row.part, 6);
      view.destroy();
    }
  });

  it("lies at the sheet's corner at rest, whatever part of a pixel the scroll stands off", () => {
    const { scroller, view, scrollTo, rest } = half(2);
    for (let step = 1; step <= 8; step++) {
      scrollTo(scroller.scrollLeft - 33.3, scroller.scrollTop - 27.7);
      rest();
      expect(view.probe().shift.x, `step ${step}`).toBe(0);
      expect(view.probe().shift.y, `step ${step}`).toBe(0);
    }
    view.destroy();
  });

  it("takes up, made anew under a box already scrolled, the place the box stands at", () => {
    const { scroller, sheet, container, view } = half(3);
    const ids = idsIn(5).filter((id) => view.cellOnSheet(id) !== undefined);
    expect(ids.length).toBeGreaterThan(0);
    const where = (drawn: TileView) => ids.map((id) => [sheet.offsetLeft + drawn.place(id)!.x - scroller.scrollLeft, drawn.place(id)!.y - scroller.scrollTop]);
    const was = where(view);
    const place = view.probe().place!;
    const scroll = [scroller.scrollLeft, scroller.scrollTop];
    view.destroy();
    const again = new TileView(container, scroller, sheet);
    again.show(content({ collapse: true }));
    for (let frame = 0; frame < 3; frame++) {
      now += 200;
      again.update();
    }
    // Nothing moved: not the scroll, and not what the box shows.
    expect([scroller.scrollLeft, scroller.scrollTop]).toEqual(scroll);
    where(again).forEach(([x, y], k) => {
      expect(x, `stitch ${ids[k]} across`).toBeCloseTo(was[k][0], 6);
      expect(y, `stitch ${ids[k]} down`).toBeCloseTo(was[k][1], 6);
    });
    // The same place across, to the part of a pixel the scroll stood off it; down, it may be the other side of rows closed up, which the box shows nothing of.
    expect(Math.abs(again.probe().place!.column.line + again.probe().place!.column.part - place.column.line - place.column.part) * cell).toBeLessThan(1);
    expect(again.probe().place!.row.line).toBeLessThanOrEqual(rows);
    again.destroy();
  });

  /** Frames run by hand, those asked for and not since called off: a glide's own, and the view's. */
  const byHand = () => {
    let serial = 0;
    const due = new Map<number, FrameRequestCallback>();
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => {
      due.set(++serial, run);
      return serial;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => void due.delete(id));
    return (ms = 16) => {
      now += ms;
      const runs = [...due.values()];
      due.clear();
      for (const run of runs) run(now);
    };
  };

  it("glides a stitch to its place in the box, the box's scroll going with it; and sent again on the way, goes on as it was going", () => {
    const tick = byHand();
    const { scroller, sheet, view, writes } = half(2);
    const at = (id: number) => ({ x: sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, y: view.place(id)!.y - scroller.scrollTop });
    const id = idsIn(4).find((one) => view.cellOnSheet(one) !== undefined)!;
    const from = at(id);
    const goes = { x: from.x + 70, y: from.y + 45 };
    writes.length = 0;
    view.glideTo(id, goes, true);
    let [last, step] = [at(id), 0];
    for (let frame = 0; frame < 5; frame++) {
      tick();
      step = Math.hypot(at(id).x - last.x, at(id).y - last.y);
      last = at(id);
      // The scroll has gone with it: the layer makes up no more than the part of a pixel a scroll is not set by.
      expect(Math.abs(view.probe().shift.x)).toBeLessThan(0.5);
      expect(Math.abs(view.probe().shift.y)).toBeLessThan(0.5);
    }
    expect(step).toBeGreaterThan(1);
    expect(writes.length).toBeGreaterThan(0);
    // Sent again, a little further down the box - as the panel below it changing height sends it: no standing start.
    const again = { x: goes.x, y: goes.y + 10 };
    view.glideTo(id, again, true);
    tick();
    expect(Math.hypot(at(id).x - last.x, at(id).y - last.y)).toBeGreaterThan(step / 2);
    for (let frame = 0; frame < 200 && scroller.dataset.gliding !== undefined; frame++) tick();
    expect(scroller.dataset.gliding).toBeUndefined();
    expect(Math.abs(at(id).x - again.x)).toBeLessThan(0.75);
    expect(Math.abs(at(id).y - again.y)).toBeLessThan(0.75);
    // At rest the scroll takes up what the layer moved, and the stitch stays where it is.
    const there = at(id);
    for (let frame = 0; frame < 3; frame++) tick(200);
    expect(view.probe().shift).toMatchObject({ x: 0, y: 0 });
    expect(at(id).x).toBeCloseTo(there.x, 6);
    expect(at(id).y).toBeCloseTo(there.y, 6);
    view.destroy();
  });

  it("sent on to another stitch on the way, goes on from where it has got to as fast as it was going", () => {
    const tick = byHand();
    const { scroller, sheet, view } = half(2);
    const at = (id: number) => ({ x: sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, y: view.place(id)!.y - scroller.scrollTop });
    const [first, second] = idsIn(4).filter((one) => view.cellOnSheet(one) !== undefined);
    const goes = { x: at(first).x + 70, y: at(first).y + 45 };
    view.glideTo(first, goes, true);
    let [last, step] = [at(first), 0];
    for (let frame = 0; frame < 5; frame++) {
      tick();
      step = Math.hypot(at(first).x - last.x, at(first).y - last.y);
      last = at(first);
    }
    expect(step).toBeGreaterThan(1);
    // The knitting gone on a stitch: the chart keeps moving, no standing start.
    view.glideTo(second, goes, true);
    tick();
    expect(Math.hypot(at(first).x - last.x, at(first).y - last.y)).toBeGreaterThan(step / 2);
    for (let frame = 0; frame < 200 && scroller.dataset.gliding !== undefined; frame++) tick();
    expect(scroller.dataset.gliding).toBeUndefined();
    expect(Math.abs(at(second).x - goes.x)).toBeLessThan(0.75);
    expect(Math.abs(at(second).y - goes.y)).toBeLessThan(0.75);
    view.destroy();
  });

  it("put there at once, not gliding, is there at once", () => {
    const { scroller, sheet, view } = half(2);
    const at = (id: number) => ({ x: sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, y: view.place(id)!.y - scroller.scrollTop });
    const id = idsIn(4).find((one) => view.cellOnSheet(one) !== undefined)!;
    const goes = { x: at(id).x + 70, y: at(id).y + 45 };
    view.glideTo(id, goes, false);
    expect(scroller.dataset.gliding).toBeUndefined();
    expect(at(id).x).toBeCloseTo(goes.x, 6);
    expect(at(id).y).toBeCloseTo(goes.y, 6);
    expect(view.probe().shift).toMatchObject({ x: 0, y: 0 });
    view.destroy();
  });

  it("from afar, is put a box short of there the frame after the one the tap is seen in, and glides in", () => {
    const tick = byHand();
    const { scroller, sheet, view } = half(2);
    const at = (id: number) => ({ x: sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, y: view.place(id)!.y - scroller.scrollTop });
    // The stitch furthest left in a row in view: further off than a box and a half.
    const far = idsIn(4)
      .filter((one) => view.place(one) !== undefined)
      .sort((a, b) => at(a).x - at(b).x)[0];
    const goes = { x: narrow / 2 - cell / 2, y: at(far).y };
    expect(goes.x - at(far).x).toBeGreaterThan(narrow * 1.5);
    const before = [scroller.scrollLeft, scroller.scrollTop];
    view.glideTo(far, goes, true);
    expect(scroller.dataset.gliding).toBe("");
    // The frame the tap is seen in: nothing moved yet.
    tick();
    expect([scroller.scrollLeft, scroller.scrollTop]).toEqual(before);
    // The next: scrolled there, a box short of where the stitch goes across and where it was down, the layer at the sheet's corner.
    tick();
    expect(scroller.scrollLeft).toBeLessThan(before[0] - narrow / 2);
    expect(view.probe().shift).toMatchObject({ x: 0, y: 0 });
    expect(goes.x - at(far).x).toBeLessThanOrEqual(narrow + 1e-6);
    expect(at(far).y).toBeCloseTo(goes.y, 6);
    for (let frame = 0; frame < 200 && scroller.dataset.gliding !== undefined; frame++) tick();
    expect(scroller.dataset.gliding).toBeUndefined();
    // As near there as the box can be put: the stitch is at the chart's left-hand edge, where the box stops.
    expect(at(far).x).toBeLessThanOrEqual(goes.x + 0.75);
    expect(at(far).x).toBeGreaterThanOrEqual(0);
    expect(at(far).y).toBeCloseTo(goes.y, 0);
    view.destroy();
  });

  it("opens and closes columns about what is under the middle of the box, which stays where it is", () => {
    const { scroller, sheet, view, scrollTo, touch, frames } = half(1);
    touch("touchstart", 1);
    const showing = () => view.probe().columnsShowing;
    // The stitch whose cell the middle of the box is in, across, in a row in view: found by where it is drawn.
    const under = () => {
      for (let row = 1; row <= rows; row++) {
        for (const id of idsIn(row)) {
          const at = view.cellOnSheet(id);
          if (!at) continue;
          const x = sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft;
          const y = view.place(id)!.y - scroller.scrollTop;
          if (x <= narrow / 2 && x + cell > narrow / 2 && y >= 0 && y < 200) return { id, x };
        }
      }
      return undefined;
    };
    // Up the chart a row at a time, the columns showing changing on the way: each time, what was under the middle has not moved across.
    let changes = 0;
    let top = scroller.scrollTop;
    for (let step = 0; step < rows - 6; step++) {
      const [columns, was] = [showing(), under()];
      top -= cell;
      scrollTo(scroller.scrollLeft, top);
      frames(20);
      if (showing() === columns || !was) continue;
      changes++;
      const at = view.place(was.id);
      // Still drawn, it is where it was.
      if (view.cellOnSheet(was.id)) expect(sheet.offsetLeft + at!.x - scroller.scrollLeft, `step ${step}`).toBeCloseTo(was.x, 6);
    }
    expect(changes).toBeGreaterThan(0);
    touch("touchend", 0);
    view.destroy();
  });

  it("never sets the box's scroll while a finger is on it", () => {
    const { scroller, view, scrollTo, touch, frames, writes } = half(2);
    writes.length = 0;
    touch("touchstart", 1);
    for (let step = 1; step <= 6; step++) {
      scrollTo(scroller.scrollLeft - 30, scroller.scrollTop - cell);
      frames(4);
    }
    expect(writes).toEqual([]);
    touch("touchend", 0);
    view.destroy();
  });

  /** The first box up the chart, half way across it, whose lines change as it goes a row further up: the row at its foot. */
  const changesAt = () => {
    for (let start = 1; start + 6 <= rows; start++) {
      const { scroller, view, scrollTo, frames } = half(start);
      const was = showing(view);
      scrollTo(scroller.scrollLeft, scroller.scrollTop - cell);
      frames(1);
      const changed = showing(view) !== was;
      view.destroy();
      if (changed) return start;
    }
    throw new Error("no lines change");
  };

  it("shows the lines the box needs where it is and no others, the sheet the size of those", () => {
    const { scroller, sheet, container, view } = half(1);
    const place = view.probe().place!;
    // As the place has it for a box this size (see place): the view lays out what that says.
    const screen = new PlaceChart(scene).screen(place.column.line, place.row.line, boxOf(narrow, 200));
    expect(container.dataset.columns).toBe(String(layout.columns));
    expect(container.dataset.rows).toBe(String(rows));
    expect(container.dataset.columnsShowing).toBe(String(screen.columns.count));
    expect(container.dataset.rowsShowing).toBe(String(screen.rows.count));
    // Closed up: fewer columns than the chart has, and the sheet no wider or taller than those showing.
    expect(screen.columns.count).toBeLessThan(layout.columns);
    expect(sheet.style.width).toBe(`${screen.columns.count * cell + gutter(cell)}px`);
    expect(sheet.style.height).toBe(`${screen.rows.count * cell}px`);
    // The stitches drawn in each row side by side, each row's running leftwards; and every column showing has one on screen or keeps two apart that are.
    let drawn = 0;
    for (let row = 1; row <= rows; row++) {
      const across = idsIn(row).filter((id) => view.cellOnSheet(id) !== undefined).map((id) => view.place(id)!.x);
      across.forEach((x, k) => k > 0 && expect(x).toBeLessThanOrEqual(across[k - 1] - cell));
      drawn += across.length;
    }
    expect(drawn).toBeGreaterThan(0);
    // At rest the layer is at the sheet's corner, and the box where its scroll says.
    expect(view.probe().shift).toMatchObject({ x: 0, y: 0 });
    expect(scroller.scrollLeft).toBeLessThan(0);
    view.destroy();
  });

  it("not asked to close up, shows every line wherever the box is, and still goes where it is sent", () => {
    const { scroller, sheet, container, view, scrollTo, rest } = half(2, { collapse: false });
    expect(showing(view)).toBe(`${layout.columns}x${rows}`);
    expect(sheet.style.width).toBe(`${layout.columns * cell + gutter(cell)}px`);
    expect(sheet.style.height).toBe(`${rows * cell}px`);
    // Scrolled, the chart goes a pixel for a pixel, nothing opening or closing.
    const id = idsIn(4)[3];
    const at = () => ({ x: sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, y: view.place(id)!.y - scroller.scrollTop });
    const was = at();
    scrollTo(scroller.scrollLeft - 70, scroller.scrollTop - 30);
    rest();
    expect(showing(view)).toBe(`${layout.columns}x${rows}`);
    expect(at().x).toBeCloseTo(was.x + 70, 6);
    expect(at().y).toBeCloseTo(was.y + 30, 6);
    expect(container.querySelector<HTMLElement>(".chart-layer")!.style.transform).toBe("");
    // And sent to a stitch, puts it there.
    view.glideTo(id, { x: 100, y: 80 }, false);
    expect(at().x).toBeCloseTo(100, 6);
    expect(at().y).toBeCloseTo(80, 6);
    view.destroy();
  });

  it("eases lines to their new places, but moves them at once when the box goes further than its own length, or when asked for less motion", () => {
    const start = changesAt();
    const moving = (view: TileView) => view.probe().moving.columns || view.probe().moving.rows;
    {
      const { scroller, view, scrollTo, frames } = half(start);
      // A row up the chart: the lines set off for their new places, and get there over the next frames.
      scrollTo(scroller.scrollLeft, scroller.scrollTop - cell);
      frames(1);
      expect(moving(view)).toBe(true);
      frames(15);
      expect(moving(view)).toBe(false);
      view.destroy();
    }
    {
      // To the chart's top right-hand corner, further than the box is wide: nothing in view before still in view, and no easing.
      const { view, scrollTo, frames } = half(start);
      const was = showing(view);
      scrollTo(0, 0);
      frames(1);
      expect(showing(view)).not.toBe(was);
      expect(moving(view)).toBe(false);
      view.destroy();
    }
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: (query: string) => ({ matches: query.includes("reduce") }),
    });
    try {
      const { scroller, view, scrollTo, frames } = half(start);
      const was = showing(view);
      scrollTo(scroller.scrollLeft, scroller.scrollTop - cell);
      frames(1);
      // Moved all the way in the one frame.
      expect(showing(view)).not.toBe(was);
      expect(moving(view)).toBe(false);
      view.destroy();
    } finally {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
  });

  it("tells of lines moved while the chart is drawn on the next frame, not in the middle of drawing it", () => {
    const { scroller, view, scrollTo, frames } = half(changesAt());
    let told = 0;
    view.onMove = () => told++;
    // The chart drawn again as the lines change: telling it then would only have it drawn again, and again.
    scrollTo(scroller.scrollLeft, scroller.scrollTop - cell);
    now += 16;
    view.show(content({ collapse: true, progress: 1 }));
    expect(told).toBe(0);
    frames(1);
    expect(told).toBe(1);
    view.destroy();
  });

  /** A canvas that takes `slow()` milliseconds to paint each tile. */
  const paintingTakes = (slow: () => number) =>
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      () =>
        new Proxy({} as Record<string, unknown>, {
          get: (target, key: string) => (key === "restore" ? () => (now += slow()) : key in target ? target[key] : () => {}),
          set: (target, key: string, value) => ((target[key] = value), true),
        }) as unknown as CanvasRenderingContext2D,
    );

  it("moves the lines at once while painting is too slow to ease them, and eases again once it is quick", () => {
    const start = changesAt();
    let slow = 0;
    paintingTakes(() => slow);
    const { scroller, view, scrollTo, frames } = half(start);
    const top = scroller.scrollTop;
    /** Up a row and back, a frame at a time: whether the first frame of each change moved the lines all the way. */
    const steps = () =>
      [top - cell, top].map((to) => {
        scrollTo(scroller.scrollLeft, to);
        frames(1);
        const atOnce = !view.probe().moving.columns && !view.probe().moving.rows;
        frames(15);
        return atOnce;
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

  it("eases the lines still after a chart slow to paint anew as its lines moved: that was no frame of easing", () => {
    const start = changesAt();
    let slow = 0;
    paintingTakes(() => slow);
    const { scroller, view, scrollTo, frames } = half(start);
    const top = scroller.scrollTop;
    const steps = (to: number[]) =>
      to.map((at) => {
        scrollTo(scroller.scrollLeft, at);
        frames(1);
        const atOnce = !view.probe().moving.columns && !view.probe().moving.rows;
        frames(15);
        return atOnce;
      });
    /*
     * Shown anew - in another wool, as it might be at another size - as the
     * box comes to other rows and their lines open: every tile in view
     * painted for the first time as it is, a tenth of a second each.
     */
    slow = 100;
    scrollTo(scroller.scrollLeft, top - cell);
    now += 16;
    view.show(content({ collapse: true, palette: { ...palette } }));
    slow = 0;
    frames(20);
    expect(view.probe().cost).toBe(0);
    expect(steps([top, top - cell])).toEqual([false, false]);
    // Slow frames of lines moving count as they did: then they are moved at once.
    slow = 20;
    steps([top, top - cell]);
    expect(steps([top, top - cell])).toEqual([true, true]);
    view.destroy();
  });

  it("finds the stitch at a point by the lines as they are drawn", () => {
    const margin = 16;
    const { sheet, view } = half(3, { margin });
    // The layer is where the page puts it - at no offset here - with the room for a join's arrow first.
    let found = 0;
    for (let row = 1; row <= rows; row++) {
      for (const id of idsIn(row)) {
        const at = view.cellOnSheet(id);
        if (!at) continue;
        expect(view.stitchAt(margin + at.x + cell / 2, at.y + cell / 2)).toBe(id);
        found++;
      }
    }
    expect(found).toBeGreaterThan(0);
    // Past the chart's left-hand edge, and below its foot, there is none.
    expect(view.stitchAt(margin - 4, cell / 2)).toBeUndefined();
    expect(view.stitchAt(margin + cell / 2, (parseFloat(sheet.style.height) || 0) + 4)).toBeUndefined();
    view.destroy();
  });

  it("zooms about the point of the chart under the fingers, which stays where it was on screen", () => {
    const { scroller, sheet, view, scrollTo, rest } = half(2);
    const id = idsIn(4).find((one) => view.cellOnSheet(one) !== undefined)!;
    // A quarter of the way into a stitch, each way.
    const onSheet = { x: view.place(id)!.x + 10, y: view.place(id)!.y + 10 };
    const onScreen = { x: sheet.offsetLeft + onSheet.x - scroller.scrollLeft, y: onSheet.y - scroller.scrollTop };
    view.show(content({ collapse: true, cell: 32 }));
    const placed = view.zoomedTo(onSheet.x, onSheet.y, onScreen.x, onScreen.y)!;
    expect(placed.x).toBeCloseTo(view.place(id)!.x + 8, 6);
    expect(placed.y).toBeCloseTo(view.place(id)!.y + 8, 6);
    // The box scrolled to put the point back under the fingers, as the page does: there it is, and nothing more moves.
    scrollTo(sheet.offsetLeft + placed.x - onScreen.x, placed.y - onScreen.y);
    rest();
    expect(sheet.offsetLeft + view.place(id)!.x + 8 - scroller.scrollLeft).toBeCloseTo(onScreen.x, 6);
    expect(view.place(id)!.y + 8 - scroller.scrollTop).toBeCloseTo(onScreen.y, 6);
    expect(view.probe().shift).toMatchObject({ x: 0, y: 0 });
    view.destroy();
  });

  it("has lines showing even with the box flung off the chart", () => {
    const { container, view, scrollTo, frames } = half(2);
    // Far past the chart's bottom left, as a fling might take a box whose sheet is still large.
    scrollTo(-5000, 5000);
    frames(1);
    expect(Number(container.dataset.columnsShowing)).toBeGreaterThan(0);
    expect(Number(container.dataset.rowsShowing)).toBeGreaterThan(0);
    view.destroy();
  });

  it("keeps the stitch being worked where it is as the knitting closes and the box changes size, but lets the page's own scroll take it along", () => {
    for (const start of [1, 3, 5]) {
      const { scroller, sheet, size, view, scrollTo, rest, frames } = half(start);
      const id = idsIn(start + 2).find((one) => {
        const at = view.cellOnSheet(one);
        const x = at && sheet.offsetLeft + at.x - scroller.scrollLeft;
        return x !== undefined && x >= 0 && x + cell <= narrow;
      })!;
      view.show(content({ collapse: true, follow: id }));
      rest();
      // From the box's top right-hand corner, which the box keeps as it changes size.
      const at = () => ({ x: scroller.clientWidth - (sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft), y: view.place(id)!.y - scroller.scrollTop });
      const was = at();
      // The knitting closed: the stitch no longer outlined, and the box taller by the panel that was under it.
      view.show(content({ collapse: true }));
      size.height = 320;
      scroller.dispatchEvent(new Event("scroll"));
      frames(2);
      expect(at().x, `rows from ${start}`).toBeCloseTo(was.x, 1);
      expect(at().y, `rows from ${start}`).toBeCloseTo(was.y, 1);
      // The page, rearranged round the chart, scrolls the box to hold the chart where it was on screen: the stitch goes with that, not back against it.
      scrollTo(scroller.scrollLeft - 30, scroller.scrollTop - 40);
      for (let frame = 0; frame < 12; frame++) {
        frames(1);
        expect(at().x, `rows from ${start}, frame ${frame}`).toBeCloseTo(was.x - 30, 1);
        expect(at().y, `rows from ${start}, frame ${frame}`).toBeCloseTo(was.y + 40, 1);
      }
      rest();
      expect(at().x, `rows from ${start}, at rest`).toBeCloseTo(was.x - 30, 1);
      expect(at().y, `rows from ${start}, at rest`).toBeCloseTo(was.y + 40, 1);
      expect(view.probe().shift).toMatchObject({ x: 0, y: 0 });
      view.destroy();
    }
  });

  it("stops a glide where it is the moment the knitter scrolls the box", () => {
    const tick = byHand();
    const { scroller, sheet, view, touch } = half(2);
    const at = (id: number) => ({ x: sheet.offsetLeft + view.place(id)!.x - scroller.scrollLeft, y: view.place(id)!.y - scroller.scrollTop });
    const id = idsIn(4).find((one) => view.cellOnSheet(one) !== undefined)!;
    view.glideTo(id, { x: at(id).x + 70, y: at(id).y + 45 }, true);
    for (let frame = 0; frame < 4; frame++) tick();
    expect(scroller.dataset.gliding).toBe("");
    touch("touchstart", 1);
    expect(scroller.dataset.gliding).toBeUndefined();
    const stopped = at(id);
    for (let frame = 0; frame < 10; frame++) tick();
    expect(at(id)).toEqual(stopped);
    touch("touchend", 0);
    view.destroy();
  });
});
