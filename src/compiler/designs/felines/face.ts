import model from "./model.json";
import { CREAM, CannotTidy, type Cell, Cells, type FelineId, type Gauge, GROUND, K, type Point, RED, copy, nearestLike, odd, offset, put, round, stitcher } from "./geometry";

/**
 * A feline's face drawn again as pixel art, on the model's places: the face's
 * hole the same either side of its middle, its eyes two alike rings, its nose
 * an hourglass and its mouth a band, each on the middle, and its teeth an
 * even zigzag across the mouth, a row from peak to trough.
 */

const EPS = 1e-6;

/** A hexagon W stitches wide and H rows tall, its top and bottom T wide (half its width unless given), its sides pointed. */
const hexagon = (W: number, H: number, T = W / 2): number[][] =>
  Array.from({ length: H }, (_, r) => {
    const y = Math.abs(r + 0.5 - H / 2);
    const hw = W / 2 - ((W / 2 - T / 2) * y) / (H / 2);
    return Array.from({ length: W }, (_, c) => (Math.abs(c + 0.5 - W / 2) <= hw + EPS ? 1 : 0));
  });

/**
 * A hexagon's ring: one W x H, less one Wi x Hi in the middle of it - but
 * for a stitch of it always between the middle and what is round it, where
 * an eye many rows taller than it is wide brings the middle's ends to its
 * edge.
 */
const ring = (W: number, H: number, Wi: number, Hi: number): number[][] => {
  const o = hexagon(W, H);
  if (Wi <= 0 || Hi <= 0) return o;
  const full = hexagon(W, H);
  const within = (r: number, c: number) => full[r]?.[c] === 1;
  const hole = hexagon(Wi, Hi);
  const [dx, dy] = [Math.floor((W - Wi) / 2), Math.floor((H - Hi) / 2)];
  hole.forEach((row, r) =>
    row.forEach((v, c) => {
      const [R, C] = [r + dy, c + dx];
      if (v && within(R - 1, C) && within(R + 1, C) && within(R, C - 1) && within(R, C + 1)) o[R][C] = 0;
    }),
  );
  return o;
};

/** Wide at its top and bottom, `waist` wide halfway down, its sides straight between. */
const hourglass = (W: number, H: number, waist: number): number[][] =>
  Array.from({ length: H }, (_, r) => {
    const y = Math.abs(r + 0.5 - H / 2);
    const hw = waist / 2 + ((W / 2 - waist / 2) * y) / (H / 2);
    return Array.from({ length: W }, (_, c) => (Math.abs(c + 0.5 - W / 2) <= hw + EPS ? 1 : 0));
  });

type Box = [number, number, number, number];
const bbox = (pts: Point[]): Box => [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];

/** The face's features in stitch coordinates, as the model has them. */
const measure = (id: FelineId, width: number, gauge: Gauge) => {
  const f = model[id];
  const st = stitcher(id, width, gauge);
  const eyes = f.eyes.map((e) => {
    const out = bbox(offset(e.ring as Point[], e.width / 2).map(st));
    const inn = bbox(offset(e.ring as Point[], -e.width / 2).map(st));
    return { out, inn, cx: (out[0] + out[2]) / 2, cy: (out[1] + out[3]) / 2 };
  });
  const nose = bbox(f.nose.map(st));
  // The nose's waist: its notches.
  const waist = st(f.nose[4])[0] - st(f.nose[1])[0];
  const mouth = bbox(f.mouth.map(st));
  const teeth = f.teeth.line.map(st);
  return { eyes, nose, waist, mouth, teeth, st };
};

/** The face's middle: a stitch, between the eyes, through the nose and the mouth, so what is on it has an odd width. */
export const middleOf = (id: FelineId, width: number, gauge: Gauge): number => {
  const { eyes, nose: n, mouth: mo } = measure(id, width, gauge);
  const [e1, e2] = eyes;
  return Math.floor(((e1.cx + e2.cx) / 2 + (n[0] + n[2]) / 2 + (mo[0] + mo[2]) / 2) / 3);
};

export interface FaceCells {
  /** The face's hole, the same either side of the middle. */
  cells: Cells;
  /** The box it is looked for in: its first and last stitch and row. */
  box: Box;
  /** The stitches the face's outline touches on either side of the middle: the only ones its mirroring may change. */
  touched: Cells;
}

/**
 * The face's hole mirrored about the middle column: each pair of stitches
 * either side of it is the face if, between them, the face covers at least
 * half of them (its coverage sampled K x K, as the raster does).
 */
export const faceCells = (id: FelineId, width: number, gauge: Gauge, mid: number): FaceCells => {
  const st = stitcher(id, width, gauge);
  const face = model[id].face.map(st);
  const xs = face.map((p) => p[0]);
  const ys = face.map((p) => p[1]);
  const [r0, r1] = [Math.max(0, Math.floor(Math.min(...ys)) - 1), Math.ceil(Math.max(...ys)) + 1];
  const span = Math.max(mid - Math.floor(Math.min(...xs)), Math.ceil(Math.max(...xs)) - mid) + 2;
  const cov = new Map<number, number>();
  for (let r = r0; r <= r1; r++) {
    // Where the face's edges cross each of the row's sample lines: a sample is in the face if an odd number cross to its right.
    const lines = Array.from({ length: K }, (_, j) => {
      const y = r + (j + 0.5) / K;
      const xs: number[] = [];
      face.forEach(([x1, y1], i) => {
        const [x2, y2] = face[(i + 1) % face.length];
        if (y1 > y !== y2 > y) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      });
      return xs;
    });
    for (let c = mid - span; c <= mid + span; c++) {
      let n = 0;
      for (const xs of lines)
        for (let i = 0; i < K; i++) {
          const x = c + (i + 0.5) / K;
          if (xs.filter((v) => x < v).length % 2) n++;
        }
      cov.set(Cells.key(c, r), n / (K * K));
    }
  }
  const at = (c: number, r: number) => cov.get(Cells.key(c, r)) ?? 0;
  const cells = new Cells();
  for (let r = r0; r <= r1; r++)
    for (let k = 0; k <= span; k++) {
      if ((at(mid - k, r) + at(mid + k, r)) / 2 >= 0.5) {
        cells.add([mid - k, r]);
        cells.add([mid + k, r]);
      }
    }
  const touched = new Cells();
  for (let r = r0; r <= r1; r++)
    for (let c = mid - span; c <= mid + span; c++) if (at(c, r) > 0 || at(2 * mid - c, r) > 0) touched.add([c, r]);
  return { cells, box: [mid - span, r0, mid + span, r1], touched };
};

/**
 * The face drawn again. The front feline's eyes are rings two stitches
 * thick (three, once an eye is nine stitches wide) round a small middle of
 * the ground, and its mouth wider along its top, as on the cloth; the back
 * one's eyes' rings are as thick as its model's, with `pupils` their middles
 * red, and its mouth a band, its corners just rounded. An eye is as many
 * rows taller than it is stitches wide as its model's is at the gauge.
 */
export const idealise = (id: FelineId, width: number, gauge: Gauge, grid: number[][], mid: number, face: FaceCells, pupils: boolean): number[][] => {
  const m = measure(id, width, gauge);
  const f = model[id];
  const g = copy(grid);
  const [e1, e2] = m.eyes;
  const [n, mo] = [m.nose, m.mouth];
  // The face's hole, mirrored about the middle: the head's red round it, the ground in it.
  const [c0, r0, c1, r1] = face.box;
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++)
      if (face.touched.has(c, r) && (g[r][c] === GROUND || g[r][c] === RED)) put(g, c, r, face.cells.has(c, r) ? GROUND : RED);
  for (const [bx0, by0, bx1, by1] of [...m.eyes.map((e) => e.out), n, mo])
    for (let r = Math.floor(by0) - 1; r < Math.floor(by1) + 2; r++)
      for (let c = Math.floor(bx0) - 1; c < Math.floor(bx1) + 2; c++) if (face.cells.has(c, r)) put(g, c, r, GROUND);

  // Eyes: as wide as the model's.
  const ow = [e1, e2].reduce((s, e) => s + (e.out[2] - e.out[0]), 0) / 2;
  const ratio = [e1, e2].reduce((s, e) => s + ((e.inn[2] - e.inn[0]) / (e.out[2] - e.out[0]) + (e.inn[3] - e.inn[1]) / (e.out[3] - e.out[1])), 0) / 4;
  const W = round(ow);
  const Wi = id === "left" ? Math.max(2 - (W % 2), W - (W >= 9 ? 6 : 4)) : Math.min(W - 2, nearestLike(ratio * W, W));
  // A ring round a middle - the front one's of the ground, the back one's a red pupil - or none.
  if (W < 1 || Wi < 1 || Wi >= W) throw new CannotTidy(`no room for the eyes' rings at width ${width}`);
  // As many rows taller than it is stitches wide as the model's eyes are at this gauge: as tall as wide at the patterns' own.
  const taller = round([e1, e2].reduce((s, e) => s + (e.out[3] - e.out[1]) - (e.out[2] - e.out[0]), 0) / 2);
  const H = Math.max(3, W + taller);
  const Hi = Wi > 0 ? Math.max(2 - (H % 2), Wi + (H - W)) : 0;
  const eye = ring(W, H, Wi, Hi);
  const full = hexagon(W, H);
  const sep = e2.cx - e1.cx;
  const a = round(mid + 0.5 - sep / 2 - W / 2);
  const top = round((e1.cy + e2.cy) / 2 - H / 2);
  for (const left of [a, 2 * mid - (a + W - 1)])
    for (let r = 0; r < H; r++)
      for (let c = 0; c < W; c++) {
        if (eye[r][c]) put(g, left + c, top + r, CREAM);
        else if (full[r][c] && pupils) put(g, left + c, top + r, RED);
      }

  // Nose.
  const NW = odd(n[2] - n[0]);
  const NH = round(n[3] - n[1]);
  const waist = Math.min(NW - 2, odd(m.waist));
  const nt = round((n[1] + n[3]) / 2 - NH / 2);
  hourglass(NW, NH, waist).forEach((row, r) => row.forEach((v, c) => v && put(g, mid - Math.floor(NW / 2) + c, nt + r, RED)));

  // Mouth, and its teeth.
  const MW = odd(mo[2] - mo[0]);
  const MH = mo[3] - mo[1] < 5 ? 4 : 6;
  let shape: number[][];
  if (id === "left") {
    const bot = (f.mouth[4][0] - f.mouth[3][0]) / (f.mouth[5][0] - f.mouth[1][0]);
    shape = Array.from({ length: MH }, (_, r) => {
      const wr = odd(MW - ((MW - MW * bot) * r) / Math.max(1, MH - 1));
      return Array.from({ length: MW }, (_, c) => (Math.abs(c - Math.floor(MW / 2)) <= Math.floor(wr / 2) ? 1 : 0));
    });
  } else {
    shape = Array.from({ length: MH }, (_, r) => Array.from({ length: MW }, (_, c) => ((r === 0 || r === MH - 1) && (c === 0 || c === MW - 1) ? 0 : 1)));
  }
  const mt = round((mo[1] + mo[3]) / 2 - MH / 2);
  shape.forEach((row, r) => row.forEach((v, c) => v && put(g, mid - Math.floor(MW / 2) + c, mt + r, CREAM)));
  const span = m.teeth[m.teeth.length - 1][0] - m.teeth[0][0];
  let k = odd(span + 1);
  while (k > 3 && k > MW - 4) k -= 2;
  const zr = mt + Math.floor((MH - 2) / 2);
  const teeth = f.teeth.yarn === "red" ? RED : GROUND;
  const cells: Cell[] = Array.from({ length: k }, (_, i) => [i, i % 2]);
  for (const [x, y] of cells) put(g, mid - Math.floor(k / 2) + x, zr + y, teeth);
  return g;
};
