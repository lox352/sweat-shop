import model from "./model.json";

/**
 * What the felines' drawing and tidying share: the model's frame at a size,
 * and the few ways of asking what of a polygon a stitch is in.
 *
 * Stitch coordinates as everywhere here: x across in stitches, y down in
 * rows, a cell [c, r] the stitch whose square is [c, c + 1) x [r, r + 1).
 */

export type Felines = typeof model;
export type FelineId = keyof Felines;
export type Point = [number, number];
/** A stitch: its column and its row. */
export type Cell = [number, number];
export interface Gauge {
  stitches: number;
  rounds: number;
}

/** Codes in a feline's grid. */
export const GROUND = 0;
export const RED = 1;
export const CREAM = 2;

/** Samples across a stitch and down a row, for its coverage. */
export const K = 8;

/** Where the model's frame is at a size: its corner, and stitches across and rows down per unit of the model. */
export const frame = (id: FelineId, width: number, gauge: Gauge) => {
  const [x0, y0, x1] = model[id].box;
  const sx = width / (x1 - x0);
  return { x0, y0, sx, sy: (sx * gauge.rounds) / gauge.stitches };
};

/** A point of the model in stitch coordinates. */
export const stitcher = (id: FelineId, width: number, gauge: Gauge) => {
  const { x0, y0, sx, sy } = frame(id, width, gauge);
  return (p: readonly number[]): Point => [(p[0] - x0) * sx, (p[1] - y0) * sy];
};

/** The whole number nearest x, the even one of two as near. */
export const round = (x: number): number => {
  const f = Math.floor(x);
  const d = x - f;
  if (d !== 0.5) return d > 0.5 ? f + 1 : f;
  return f % 2 === 0 ? f : f + 1;
};

/** The odd whole number nearest x, the larger of two as near, at least 1. */
export const odd = (x: number): number => Math.max(1, 2 * Math.floor((x - 1) / 2 + 0.5) + 1);

/** The whole number nearest x that is odd or even as `like` is, at least 1. */
export const nearestLike = (x: number, like: number): number => {
  const p = like % 2;
  return Math.max(p ? 1 : 2, 2 * Math.floor((x - p) / 2 + 0.5) + p);
};

export const mean = (v: number[]): number => v.reduce((s, x) => s + x, 0) / v.length;

export const area = (poly: Point[]) => poly.reduce((s, [x, y], i) => s + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0) / 2;

/** A convex polygon moved out by `d` along every edge (in, for a negative `d`), its corners mitred. */
export const offset = (poly: Point[], d: number): Point[] => {
  const sign = area(poly) > 0 ? -1 : 1;
  const lines = poly.map(([x1, y1], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len];
    const [nx, ny] = [-uy * sign, ux * sign];
    return { p: [x1 + nx * d, y1 + ny * d] as Point, u: [ux, uy] as Point };
  });
  return lines.map((l, i) => {
    const m = lines[(i + lines.length - 1) % lines.length];
    const det = m.u[0] * -l.u[1] - -l.u[0] * m.u[1];
    const t = ((l.p[0] - m.p[0]) * -l.u[1] - -l.u[0] * (l.p[1] - m.p[1])) / det;
    return [m.p[0] + m.u[0] * t, m.p[1] + m.u[1] * t];
  });
};

/** Where the edges of these polygons cross a level line at `y`, left to right. */
export const crossings = (polys: Point[][], y: number): number[] => {
  const xs: number[] = [];
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      if (y1 > y !== y2 > y) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
    }
  }
  return xs.sort((a, b) => a - b);
};

/** Whether a point is inside a polygon, by the even-odd rule: the edges crossing its level to its right. */
export const inside = (poly: Point[], x: number, y: number): boolean => {
  let n = false;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) n = !n;
  }
  return n;
};

/** 8-connected cells along a line between two points in stitch coordinates. */
export const cellsAlong = ([x1, y1]: Point, [x2, y2]: Point): Cell[] => {
  const [a, b, c, d] = [x1 - 0.5, y1 - 0.5, x2 - 0.5, y2 - 0.5];
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(c - a), Math.abs(d - b))));
  const out: Cell[] = [];
  for (let i = 0; i <= n; i++) out.push([Math.round(a + ((c - a) * i) / n), Math.round(b + ((d - b) * i) / n)]);
  return out;
};

/** A set of stitches, keyed by column and row (each within a few thousand of the feline's corner). */
export class Cells {
  private readonly keys = new Map<number, Cell>();
  constructor(cells: Iterable<Cell> = []) {
    for (const cell of cells) this.add(cell);
  }
  static key = (c: number, r: number) => (r + 4096) * 16384 + (c + 4096);
  has = (c: number, r: number) => this.keys.has(Cells.key(c, r));
  add = ([c, r]: Cell) => void this.keys.set(Cells.key(c, r), [c, r]);
  delete = (c: number, r: number) => void this.keys.delete(Cells.key(c, r));
  get size() {
    return this.keys.size;
  }
  [Symbol.iterator] = () => this.keys.values();
  /** Its stitches, column by column, each column top to bottom. */
  sorted = (): Cell[] => [...this.keys.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

/**
 * The stitches most of whose K x K samples are inside the polygon (in
 * stitches), by the even-odd rule, in rows `rows` if given: its outline as the
 * raster fills it. `once`: a sample two spans share (where they meet at a
 * vertex) counted once.
 */
export const maskOf = (poly: Point[], height: number, rows?: [number, number], once = false): Cells => {
  const ys = poly.map((p) => p[1]);
  const out = new Cells();
  const [lo, hi] = [Math.max(0, Math.floor(Math.min(...ys))), Math.min(height, Math.ceil(Math.max(...ys)) + 1)];
  for (let r = lo; r < hi; r++) {
    if (rows && !(rows[0] <= r && r <= rows[1])) continue;
    const count = new Map<number, number>();
    for (let j = 0; j < K; j++) {
      const xs = crossings([poly], r + (j + 0.5) / K);
      let last = -Infinity;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const b = Math.floor(xs[k + 1] * K - 0.5);
        const a = once ? Math.max(Math.ceil(xs[k] * K - 0.5), last + 1) : Math.ceil(xs[k] * K - 0.5);
        if (b < a) continue;
        last = b;
        // The samples a to b, stitch by stitch.
        for (let c = Math.floor(a / K); c <= Math.floor(b / K); c++) count.set(c, (count.get(c) ?? 0) + Math.min(b, c * K + K - 1) - Math.max(a, c * K) + 1);
      }
    }
    for (const [c, n] of count) if (n > (K * K) / 2) out.add([c, r]);
  }
  return out;
};

/** Each stitch's share of its K x K samples inside the polygon (in stitches), by the even-odd rule. */
export const coverage = (poly: Point[], cells: Cell[]): Map<number, number> => {
  const out = new Map<number, number>();
  const byRow = new Map<number, number[]>();
  for (const [c, r] of cells) byRow.set(r, [...(byRow.get(r) ?? []), c]);
  for (const [r, cs] of byRow) {
    const n = new Map<number, number>(cs.map((c) => [c, 0]));
    for (let j = 0; j < K; j++) {
      const xs = crossings([poly], r + (j + 0.5) / K);
      for (const c of cs)
        for (let i = 0; i < K; i++) {
          const x = c + (i + 0.5) / K;
          if (xs.filter((v) => v < x).length % 2) n.set(c, n.get(c)! + 1);
        }
    }
    for (const c of cs) out.set(Cells.key(c, r), n.get(c)! / (K * K));
  }
  return out;
};

/** Thrown where a feline, or a part of it, can't be tidied at a size: where the back one's whiskers can't stand clear they are left as traced, and the rest tidied (see tidy); where there is no room for a feline's eyes' rings, it is drawn as traced (see drawFeline). */
export class CannotTidy extends Error {}

/** A copy of a grid, to change. */
export const copy = (grid: number[][]): number[][] => grid.map((row) => [...row]);

/** A stitch set in a grid, which must be in it. */
export const put = (grid: number[][], c: number, r: number, v: number) => {
  if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) throw new RangeError(`stitch ${c}, row ${r} is off the feline`);
  grid[r][c] = v;
};
