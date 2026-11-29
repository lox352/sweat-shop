/**
 * The scroll harness's measures (see scroll/metrics.mjs), held to recordings
 * made up. What the suite passes (scroll-quality.spec.mjs) is worth only
 * what its measures still catch.
 *
 * For jumps: a box the size of a phone's with five stitches followed in it,
 * at rest but for one frame, in which the stitches move and the box is
 * scrolled as each case says.
 */
import { test, expect } from "playwright/test";
import { gesturesOf, measure } from "./scroll/metrics.mjs";

const box = { left: 0, top: 0, width: 400, height: 600 };

/**
 * Two dozen frames, in the tenth of which the stitches followed are `moved`
 * on screen, the box is `scrolled`, and the page set its scroll by each of
 * `writes` - a glide's, or not.
 */
const recording = ({ moved = [0, 0], scrolled = [0, 0], writes = [] }) => {
  const frames = [];
  for (let k = 0; k < 24; k++) {
    const t = 1000 + k * 16.7;
    const [dx, dy] = k < 10 ? [0, 0] : moved;
    const [sx, sy] = k < 10 ? [0, 0] : scrolled;
    frames.push({
      t,
      ts: t + 8,
      view: 1,
      s: {
        scroll: { left: -2000 + sx, top: 1000 + sy, width: 6000, height: 4000, clientWidth: box.width, clientHeight: box.height },
        sheet: { left: 0, top: 0 },
        shift: { x: 0, y: 0 },
        chart: { width: 6000, height: 4000 },
        moving: { columns: false, rows: false },
        cell: 16,
      },
      box,
      sheetRect: { left: 0, top: 0 },
      transform: "",
      a: [[100, 100], [300, 100], [100, 400], [300, 400], [200, 250]].map(([x, y], id) => [id, x + dx, y + dy, 16]),
      next: null,
      vw: box.width,
      vh: box.height,
      dpr: 2,
    });
  }
  // Set in the tenth frame, before it was sampled.
  return { frames, marks: [], loafs: [], writes: writes.map((write) => ({ t: frames[10].t + 2, what: "scrollLeft", value: 0, from: "", ...write })) };
};

const none = { slip: 0, set: 0, lurch: 0 };
const cases = [
  ["stitches pushed out of the box with no scroll to take them", { moved: [-448, 0] }, { ...none, slip: 1 }],
  ["stitches pushed sixty pixels across the box with no scroll", { moved: [-60, 0] }, { ...none, slip: 1 }],
  // The knitting gone on to a round that begins the far side of the chart: see TileView.glideTo.
  [
    "the box put far off by a glide, its lines laid out afresh there, the stitches hundreds of pixels beyond where its scroll took them",
    { moved: [-4142, 16], scrolled: [3710, -16], writes: [{ glide: true, by: [3710, 0] }, { glide: true, by: [0, -16] }] },
    none,
  ],
  ["the box put as far off by a scroll the page set itself", { moved: [-3710, 0], scrolled: [3710, 0], writes: [{ glide: false, by: [3710, 0] }] }, { ...none, set: 1 }],
  // The sheet fitted at rest and the box put far off in the frame after, on a machine too busy to sample between.
  [
    "a scroll set at rest that moves nothing, and a glide's put, sampled as one frame",
    { moved: [-4142, 16], scrolled: [3711, 6], writes: [{ glide: false, by: [1, 22] }, { glide: true, by: [3710, -16] }] },
    none,
  ],
  ["a scroll set at rest that moves nothing", { scrolled: [1, 22], writes: [{ glide: false, by: [1, 22] }] }, none],
  ["a scroll set at rest that takes what is on screen with it", { moved: [0, -40], scrolled: [0, 40], writes: [{ glide: false, by: [0, 40] }] }, { ...none, set: 1 }],
  ["the box put on by a glide, what is still in it a hundred pixels from where the scroll took it", { moved: [-250, 0], scrolled: [150, 0], writes: [{ glide: true, by: [150, 0] }] }, { ...none, slip: 1 }],
  ["the box put on by a glide, everything where the scroll took it", { moved: [-150, 0], scrolled: [150, 0], writes: [{ glide: true, by: [150, 0] }] }, none],
  ["the box flung a box and a half on in a frame, everything gone with it", { moved: [0, -900], scrolled: [0, 900] }, none],
];

test.describe("the jumps counted in a frame", () => {
  for (const [name, frame, jumps] of cases) {
    test(name, () => {
      expect(measure(recording(frame)).jumps.byKind).toEqual(jumps);
    });
  }
});

/*
 * Whatever moves outside the knitter's gestures is the chart's own doing,
 * and is held to going one way and coming to rest. A wheel's and a
 * trackpad's were once never taken to end: all they did was counted as the
 * chart shaking by itself, and nothing after the last of them was looked at.
 */
test("a gesture runs from its mark to its end, a swipe's fling included", () => {
  const marks = (...whats) => whats.map((what, k) => ({ t: 100 * (k + 1), what }));
  expect(gesturesOf(marks("wheel -12 x 100", "wheel done", "wheel -12 x 100 across", "wheel done"))).toEqual([[100, 200], [300, 400]]);
  expect(gesturesOf(marks("trackpad 0,-1400", "trackpad done", "pinch -30 x 4", "pinch done", "touch pinch 6", "pinch done"))).toEqual([[100, 200], [300, 400], [500, 600]]);
  expect(gesturesOf(marks("swipe 0,260 @1600 ios", "lifted", "fling done", "end of round", "swipe 0,220 @300 no fling", "lifted"))).toEqual([[100, 300], [500, 600]]);
  // One never ended goes on to the end of the recording.
  expect(gesturesOf(marks("press -", "zoom done", "swipe 0,260 @1600 ios", "lifted"))).toEqual([[300, Infinity]]);
});
