import { describe, expect, it } from "vitest";
// @ts-expect-error a script, with no types of its own
import { measure } from "../../../e2e/scroll/metrics.mjs";

/*
 * The scroll harness's measure (e2e/scroll/metrics.mjs), of recordings made
 * up here: a box 400 across at the top of the page, scrolled down a chart
 * far bigger than it, and three stitches followed in a row across it.
 */
const period = 1000 / 60;

interface Frame {
  t: number;
  /** The box's scroll down, and where the stitches are on screen. */
  top: number;
  y: number;
  height?: number;
}

const frame = ({ t, top, y, height = 600 }: Frame) => ({
  t,
  ts: t + 3,
  view: 1,
  scaled: false,
  s: {
    scroll: { left: 0, top, width: 4000, height: 6000, clientWidth: 400, clientHeight: height },
    sheet: { left: 0, top: 0, width: 4000, height: 6000 },
    shift: { x: 0, y: 0, targetX: 0, targetY: 0 },
    moving: { columns: false, rows: false },
    touching: false,
    cell: 16,
    chart: { width: 4000, height: 6000 },
    unpainted: 0,
    unpaintedNear: 0,
    cost: 4,
    paints: 0,
    paintTime: 0,
    absorbed: { x: 0, y: 0 },
  },
  box: { left: 0, top: 0, width: 400, height },
  sheetRect: { left: 0, top: -top },
  transform: "",
  a: [1, 2, 3].map((id) => [id, id * 100, y, 16]),
  next: null,
  vw: 400,
  vh: 800,
  dpr: 3,
});

/** The page setting the box's scroll itself, just before the frame `k` on time. */
const setIn = (k: number) => ({ t: 1000 + k * period - 2, what: "scrollTop", value: 0, from: "", glide: false });

const measured = (frames: Frame[], writes: ReturnType<typeof setIn>[] = []) =>
  measure({ frames: frames.map(frame), writes, marks: [], loafs: [] });

describe("measuring how the chart moves, a scroll the browser puts back", () => {
  const none = { slip: 0, set: 0, lurch: 0 };
  /** The frames whose scroll was counted as put back, among those counted as jumps. */
  const putBack = (jumps: { list: { frame: number; putBack?: boolean }[] }) => jumps.list.filter((j) => j.putBack).map((j) => j.frame);

  /*
   * A window made shorter as a finger drags: the page keeps the box's
   * bottom corner, scrolling it on by as much in the frame, and the finger
   * drags on from there, the other way. A phone's does: the stitches move
   * with every step of it. Once it had gone back over half the way the page
   * set, the scroll seemed put back, and the finger's step was counted as a
   * jump the page made.
   */
  const dragged = (move: (k: number) => number) => {
    const frames: Frame[] = [];
    let [top, y] = [3000, 300];
    for (let k = 0; k < 30; k++) {
      if (k > 0 && k < 20) [top, y] = [top - move(k), y + move(k)];
      // 133 shorter, the box kept at its bottom corner: what was at its foot is still at its foot.
      if (k === 10) [top, y] = [top + 133, y - 133];
      frames.push({ t: 1000 + k * period, top, y, height: k < 10 ? 600 : 467 });
    }
    return measured(frames, [setIn(10)]).jumps.byKind;
  };

  it("is not a finger dragging on from where the page set it", () => {
    expect(dragged(() => 34)).toEqual(none);
  });

  /*
   * Its step in the frame the page set the scroll is the finger's as much
   * as the rest: taken as all the page's, a finger going over a third of
   * the set a frame seemed to take back more of it each frame than it went
   * on; as did one whose moves came two in that frame, as a touch's come
   * every 16 milliseconds and not every frame.
   */
  it("is not a finger dragging on however fast, or unevenly, its moves come", () => {
    expect(dragged(() => 50)).toEqual(none);
    expect(dragged((k) => 33.3 * (k === 10 ? 2 : k === 13 ? 0 : 1))).toEqual(none);
  });

  /*
   * A finger turned back a frame or two after the page set the scroll,
   * having gone on its way: as far back in a frame as the set went, it is a
   * put-back as far as the measure can tell, but by more, or less, it is the
   * finger's own.
   */
  it("is not a finger turned back after the page set it", () => {
    const turned = (steps: Record<number, number>, set: number, layerTakesIt: boolean) => {
      const frames: Frame[] = [];
      let [top, y] = [3000, 300];
      for (let k = 0; k < 30; k++) {
        const step = steps[Math.min(k, 12)] ?? 0;
        [top, y] = [top + step, y - step];
        if (k === 10) [top, y] = [top + set, layerTakesIt ? y : y - set];
        frames.push({ t: 1000 + k * period, top, y, height: k < 10 || layerTakesIt ? 600 : 600 - set });
      }
      return measured(frames, [setIn(10)]).jumps.byKind;
    };
    // Going 20 a frame, the window made 8 shorter, and the finger back the other way, 30 a frame, from two frames on.
    const going: Record<number, number> = { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20, 6: 20, 7: 20, 8: 20, 9: 20, 10: 20, 11: 20, 12: -30 };
    expect(turned(going, 8, false)).toEqual(none);
    // Still, the scroll set 40 on with nothing on screen moving for it, then dragged 50 on and back 30 a frame.
    expect(turned({ 11: 50, 12: -30 }, 40, true)).toEqual(none);
  });

  /*
   * A fling slowing as it goes, as an iPhone's does, falls behind where it
   * would be going on as it was by a few pixels a frame: as far as a small
   * set the page makes its way, which it takes none of back.
   */
  it("is not a fling slowing as it goes", () => {
    for (const set of [10, 30]) {
      const frames: Frame[] = [];
      let [top, y, speed] = [3000, 300, 150];
      for (let k = 0; k < 30; k++) {
        if (k > 0) [top, y, speed] = [top + speed, y - speed, speed * 0.998 ** period];
        if (k === 10) top += set;
        frames.push({ t: 1000 + k * period, top, y });
      }
      expect(putBack(measured(frames, [setIn(10)]).jumps)).toEqual([]);
    }
  });

  /*
   * A fling going on as the page sets the scroll at rest, moving the layer
   * by as much: an iPhone keeps its own scroll, putting the one set back in
   * the next frame. The chart puts its layer back for it, and nothing jumps;
   * left where it was, everything jumps by as far as the scroll was set.
   */
  it("is still one put back in a frame, nothing on screen to move for it", () => {
    const flung = (layerPutBack: boolean) => {
      const frames: Frame[] = [];
      let [top, y] = [3000, 300];
      for (let k = 0; k < 30; k++) {
        if (k > 0 && k < 20) [top, y] = [top + 20, y - 20];
        if (k === 10) top -= 200;
        if (k === 11) [top, y] = [top + 200, layerPutBack ? y : y - 200];
        frames.push({ t: 1000 + k * period, top, y });
      }
      return measured(frames, [setIn(10)]).jumps;
    };
    expect(flung(true).byKind.set).toBe(0);
    const left = flung(false);
    expect(left.byKind.set).toBe(1);
    expect(left.list[0]).toMatchObject({ kind: "set", off: 220, putBack: true });
  });

  /*
   * And once: the fling going on from where it was put back is back where
   * it would have been, and goes on as it was going, taking nothing back.
   * Counted as put back again, each of its frames was a jump by all that
   * moved on screen in it.
   */
  it("is put back in the frame it is, not in the fling's frames after", () => {
    const frames: Frame[] = [];
    let [top, y] = [3000, 300];
    for (let k = 0; k < 30; k++) {
      if (k > 0 && k < 20) [top, y] = [top + 30, y - 30];
      if (k === 10) top -= 45;
      // The layer left where it was: everything jumps as the scroll is put back.
      if (k === 11) [top, y] = [top + 45, y - 45];
      frames.push({ t: 1000 + k * period, top, y });
    }
    expect(putBack(measured(frames, [setIn(10)]).jumps)).toEqual([11]);
  });
});

describe("measuring how the chart moves, jitter", () => {
  /** Lines easing 60 across in 150ms, the box still, drawn every `every` milliseconds: at rest a while either side, frames on time. */
  const easing = (every: number) => {
    const frames: Frame[] = [];
    const at = (s: number) => 300 + 60 * (3 * s * s - 2 * s * s * s);
    let t = 1000;
    for (let k = 0; k < 20; k++, t += period) frames.push({ t, top: 3000, y: at(0) });
    const from = t - period;
    for (let since = every; since < 150 + every; since += every) {
      t = from + since;
      frames.push({ t, top: 3000, y: at(Math.min(1, since / 150)) });
    }
    for (let k = 0; k < 20; k++) frames.push({ t: (t += period), top: 3000, y: at(1) });
    return measured(frames).jitter;
  };

  /*
   * A slow machine draws a frame in three of the display's: the lines move
   * three times as far in it, which is right, and its speed is over the
   * whole of its time. Taken as a frame's apart, the speeds seemed to change
   * nine times as much as they do.
   */
  it("is of the lines' motion, not of how late the frames came", () => {
    const onTime = easing(period);
    const late = easing(3 * period);
    expect(onTime.max).toBeLessThan(3);
    expect(late.max).toBeLessThan(3);
  });

  it("is still a frame drawn with the lines of the frame before", () => {
    const frames: Frame[] = [];
    let y = 300;
    for (let k = 0; k < 40; k++) {
      // Going 5 a frame, then none in one and twice as far in the next.
      if (k > 10 && k < 30 && k !== 20) y += k === 21 ? 10 : 5;
      frames.push({ t: 1000 + k * period, top: 3000, y });
    }
    expect(measured(frames).jitter.max).toBe(15);
  });
});
