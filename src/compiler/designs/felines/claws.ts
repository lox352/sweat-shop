import model from "./model.json";
import { CREAM, CannotTidy, type Cell, Cells, type FelineId, type Gauge, GROUND, type Point, RED, copy, mean, round, stitcher } from "./geometry";

/**
 * Pixel-art claws for the felines' hands and feet, drawn from glyphs
 * measured off the model.
 *
 * Each claw is built in its "<" orientation - its tip at the left, its arms
 * opening to the right - and turned to face the way the model's does. A
 * claw is a set of stitches; a hand's or a foot's, a list of them.
 */

export type Claw = Cells;

/** How far an arm has stepped out, k rows from its tip, stepping a stitch every R rows. */
const run = (k: number, R: number, sharp = true) => (sharp ? Math.ceil(k / R) : Math.floor(k / R));

const across = (cells: Iterable<Cell>) => {
  const xs = [...cells].map(([c]) => c);
  return Math.max(...xs) - Math.min(...xs);
};

/** A claw about its tip (0, 0) in "<" orientation: its arms u rows up and l down, stepping out a stitch every two rows, S stitches thick. */
const chevron = (S: number, u: number, l: number): Claw => {
  const cells = new Cells();
  for (let k = -u; k <= l; k++) for (let s = 0; s < S; s++) cells.add([run(Math.abs(k), 2) + s, k]);
  return cells;
};

/** The front's claws are hooked, their upper arm shorter, a third of their pitch cream. */
const stroke = (P: number) => Math.max(1, Math.min(round((1 / 3) * P), P - 2));

/** Each hand's claws in stitches, outermost first, and their shared measures (both hands' means). */
const handMeasure = (id: FelineId, width: number, gauge: Gauge) => {
  const st = stitcher(id, width, gauge);
  const hands = model[id].hands.map((hand, h) => {
    const inward = h === 0 ? 1 : -1;
    const claws = hand.map((c) => c.map(st)).sort((a, b) => a[1][0] * inward - b[1][0] * inward);
    // -1: "<", +1: ">".
    const point = claws[0][1][0] < (claws[0][0][0] + claws[0][2][0]) / 2 ? -1 : 1;
    return { claws, inward, point };
  });
  const all = hands.flatMap((hd) => hd.claws);
  return {
    hands,
    pitch: mean(hands.map((hd) => Math.abs(hd.claws[hd.claws.length - 1][1][0] - hd.claws[0][1][0]) / (hd.claws.length - 1))),
    upper: mean(all.map((c) => c[1][1] - c[0][1])),
    lower: mean(all.map((c) => c[2][1] - c[1][1])),
  };
};

/** How wide a hand's red is, row by row through its claws, at its middle: the median. */
const redWidth = (bare: number[][], claws: Point[][]): number => {
  const ys = claws.flat().map((p) => p[1]);
  const xs = claws.flat().map((p) => p[0]);
  const cx = Math.floor((Math.min(...xs) + Math.max(...xs)) / 2);
  const widths: number[] = [];
  for (let r = Math.floor(Math.min(...ys)) + 1; r < Math.floor(Math.max(...ys)) + 1; r++) {
    const row = bare[r];
    if (row[cx] !== RED) continue;
    let [a, b] = [cx, cx];
    while (a > 0 && row[a - 1] === RED) a--;
    while (b < row.length - 1 && row[b + 1] === RED) b++;
    widths.push(b - a + 1);
  }
  if (!widths.length) throw new CannotTidy("a hand with no red to put its claws on");
  widths.sort((a, b) => a - b);
  return widths[Math.floor(widths.length / 2)];
};

/**
 * The front feline's hands' claws: one hooked claw, measured off the model's,
 * repeated a whole number of stitches apart, four to a hand if they fit its
 * red - give or take two stitches - thinner first, then closer, then fewer;
 * the group centred where the model's claws are, their tips on its row.
 * `bare` is the feline drawn without its claws. Each hand's claws in turn,
 * and how many a hand has.
 */
export const drawHands = (id: FelineId, width: number, gauge: Gauge, bare: number[][]): { claws: Claw[]; n: number } => {
  const m = handMeasure(id, width, gauge);
  const red = Math.min(...m.hands.map((hd) => redWidth(bare, hd.claws)));
  const [u, l] = [Math.max(2, round(m.upper)), Math.max(3, round(m.lower))];
  let P = Math.max(3, round(m.pitch));
  let S = stroke(P);
  let n = 4;
  const widthOf = () => (n - 1) * P + across(chevron(S, u, l)) + 1;
  while (widthOf() > red + 2) {
    if (S > 1) S--;
    else if (P > 3) {
      P--;
      S = Math.min(S, stroke(P));
    } else if (n > 1) n--;
    else break;
  }
  const glyph = [...chevron(S, u, l)];
  const claws: Claw[] = [];
  for (const { claws: cl, inward, point } of m.hands) {
    // The glyph as this hand's claws face: "<" as built, ">" mirrored.
    const cells: Cell[] = glyph.map(([c, r]) => [point === -1 ? c : -c, r]);
    const xs = cl.flat().map((p) => p[0]);
    const centre = (Math.max(...xs) + Math.min(...xs)) / 2;
    const tipRow = Math.floor(mean(cl.map((c) => c[1][1])));
    const ext = [Math.min(...cells.map(([c]) => c)), Math.max(...cells.map(([c]) => c))];
    const group = (n - 1) * P + ext[1] - ext[0] + 1;
    const left = round(centre - group / 2);
    for (let i = 0; i < n; i++) {
      // Claws step inward from the outermost; placed so the group's left edge is `left`.
      const ox = left - ext[0] + (inward === 1 ? i : n - 1 - i) * P;
      claws.push(new Cells(cells.map(([c, r]) => [ox + c, tipRow + r])));
    }
  }
  return { claws, n };
};

/**
 * A foot's claw in "<" orientation: its upper arm U rows up from its tip
 * (a, t) a stitch every `up` rows, its lower arm a stitch every 2 rows down to
 * its corner Dn rows below, its tail from there back to column B.
 */
const footClaw = (a: number, t: number, U: number, Dn: number, B: number, sharp: boolean, up: number): Cell[] => {
  const cells: Cell[] = [];
  for (let k = 0; k <= U; k++) cells.push([a + run(k, up, sharp), t - k]);
  for (let k = 0; k <= Dn; k++) cells.push([a + run(k, 2, sharp), t + k]);
  for (let c = a + run(Dn, 2, sharp); c <= B; c++) cells.push([c, t + Dn]);
  return cells;
};

/**
 * Each foot's claws, nested: five alike but for their points, sharp and
 * blunt by turns, 3 then 2 stitches apart - two and a half a claw - each
 * tail two rows above the last, all running back to the back of the foot.
 */
export const drawFeet = (id: FelineId, width: number, gauge: Gauge): Claw[][] => {
  const st = stitcher(id, width, gauge);
  const feet = model[id].feet.map((foot) => {
    const claws = foot.map((c) => c.map(st));
    return { claws, inward: claws[0][3][0] > claws[0][1][0] ? 1 : -1 };
  });
  const all = feet.flatMap((f) => f.claws);
  const U = Math.max(1, round(mean(all.map((c) => c[1][1] - c[0][1]))));
  const D0 = round(mean(feet.map((f) => f.claws[0][2][1] - f.claws[0][1][1])));
  return feet.map(({ claws: cl, inward }) => {
    // In "<" orientation: x as it is for a foot whose claws point left, mirrored (about 0) for one pointing right.
    const X = (x: number) => (inward === 1 ? x : -x);
    const a0 = Math.floor(X(cl[0][1][0]) + (inward === -1 ? 0.5 : 0));
    const t = Math.floor(mean(cl.map((c) => c[1][1])));
    const B = Math.floor(mean(cl.map((c) => X(c[3][0]))));
    const offs = [0, 3, 5, 8, 10, 13];
    const claws: Claw[] = [];
    for (let i = 0; i < cl.length; i++) {
      const Dn = D0 - 2 * i;
      if (Dn < 0) break;
      const cells = footClaw(a0 + offs[i], t, Math.max(0, U), Dn, B, i % 2 === 0, 2);
      claws.push(new Cells(cells.map(([c, r]) => [inward === 1 ? c : -c, r])));
    }
    return claws;
  });
};

/** Red round every claw stitch where the ground shows, then the claws in cream - as the raster does - and a stitch of the ground left alone among them, red all round it, filled. */
export const paint = (grid: number[][], claws: Claw[]): number[][] => {
  const [H, W] = [grid.length, grid[0].length];
  const g = copy(grid);
  const all = new Cells(claws.flatMap((cl) => [...cl]));
  for (const [c, r] of all)
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        const [rr, cc] = [r + dr, c + dc];
        if (rr >= 0 && rr < H && cc >= 0 && cc < W && g[rr][cc] === GROUND) g[rr][cc] = RED;
      }
  for (const [c, r] of all) if (r >= 0 && r < H && c >= 0 && c < W) g[r][c] = CREAM;
  const near = new Cells();
  for (const [c, r] of all) for (let dc = -2; dc <= 2; dc++) for (let dr = -2; dr <= 2; dr++) near.add([c + dc, r + dr]);
  for (const [c, r] of near.sorted())
    if (r > 0 && r < H - 1 && c > 0 && c < W - 1 && g[r][c] === GROUND && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dc, dr]) => g[r + dr][c + dc] !== GROUND))
      g[r][c] = RED;
  return g;
};

/**
 * The red standing above a hand's or foot's claws - the outline's bumps, left
 * a stitch or two proud of the red along the claws' tops: every patch of red
 * above that row, over the claws, that does not run on (up the leg, or out
 * past the claws) beyond `reach` rows above it and `side` stitches either
 * side of the claws' tops.
 */
const bumps = (g: number[][], group: Claw[], reach = 6, side = 4): Cell[] => {
  const cells = group.flatMap((cl) => [...cl]);
  const top = Math.min(...cells.map(([, r]) => r));
  const tops = cells.filter(([, r]) => r === top).map(([c]) => c);
  const [lo, hi] = [Math.min(...tops) - 1 - side, Math.max(...tops) + 1 + side];
  // The window: the rows above the red along the claws' tops.
  const [r0, r1] = [top - 1 - reach, top - 2];
  const [H, W] = [g.length, g[0].length];
  const inWindow = (c: number, r: number) => r0 <= r && r <= r1 && lo <= c && c <= hi;
  const seen = new Cells();
  const out: Cell[] = [];
  for (let r = Math.max(0, r0); r <= r1; r++)
    for (let c = Math.max(0, lo); c <= Math.min(W - 1, hi); c++) {
      if (g[r][c] !== RED || seen.has(c, r)) continue;
      const patch: Cell[] = [];
      const stack: Cell[] = [[c, r]];
      let escapes = false;
      seen.add([c, r]);
      while (stack.length) {
        const [x, y] = stack.pop()!;
        patch.push([x, y]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const [nx, ny] = [x + dx, y + dy];
          // Down into the row along the claws' tops is where every patch meets.
          if (ny > r1 || !(nx >= 0 && nx < W && ny >= 0 && ny < H) || g[ny][nx] !== RED) continue;
          if (!inWindow(nx, ny)) {
            escapes = true;
            continue;
          }
          if (!seen.has(nx, ny)) {
            seen.add([nx, ny]);
            stack.push([nx, ny]);
          }
        }
      }
      if (!escapes) out.push(...patch);
    }
  return out;
};

/** In the row of red along a group's claws' top ends, the stitches between the ends' red that are red only because the outline is: open above, they would join two ends' red into one. */
const endGaps = (g: number[][], group: Claw[]): Cell[] => {
  const cells = group.flatMap((cl) => [...cl]);
  const top = Math.min(...cells.map(([, r]) => r));
  const tops = cells.filter(([, r]) => r === top).map(([c]) => c);
  const rim = new Cells(tops.flatMap((c) => [-1, 0, 1].map((dc): Cell => [c + dc, top - 1])));
  const r = top - 1;
  const out: Cell[] = [];
  for (let c = Math.min(...tops) - 1; c <= Math.max(...tops) + 1; c++)
    if (r > 0 && c >= 0 && c < g[0].length && !rim.has(c, r) && g[r][c] === RED && g[r - 1][c] === GROUND) out.push([c, r]);
  return out;
};

/**
 * Each hand's and foot's top over its claws' ends: the red round the ends and
 * nothing else - the outline's bumps standing above it cleared, and the gaps
 * between the ends' red left open.
 */
export const tops = (grid: number[][], groups: Claw[][]): number[][] => {
  const g = copy(grid);
  for (const group of groups) {
    for (const [c, r] of bumps(g, group)) g[r][c] = GROUND;
    for (const [c, r] of endGaps(g, group)) g[r][c] = GROUND;
  }
  return g;
};
