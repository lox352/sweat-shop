import model from "./model.json";
import { CannotTidy, type Cell, Cells, type FelineId, type Gauge, GROUND, type Point, RED, cellsAlong, copy, coverage, maskOf, put, round, stitcher } from "./geometry";

/**
 * The back feline's whiskers as pixel art: one stitch wide, stepping out a
 * stitch every two rows from the head's side, alike and evenly spaced, the
 * same either side of the face - and the head's sides they grow from the same
 * either side too. On the right the ear's outer edge runs straight on into
 * the top whisker, as on the cloth.
 *
 * A whisker is a line q and a tip row t: in row r it is ceil((q + r) / 2)
 * stitches out from the face's middle column, from its tip up to where it
 * meets the head.
 */

interface Whisker {
  q: number;
  t: number;
}

/** How far out from the middle a line is in a row. */
const out = (q: number, r: number) => Math.ceil((q + r) / 2);

/** The vertices of the body's outline that are whisker roots traced into it: a sliver out along a whisker and straight back. */
const wedges: Partial<Record<FelineId, number[]>> = { right: [156] };

/** The body's stitches, as the raster fills them: most of a stitch's samples inside the outline. */
const bodyMask = (id: FelineId, width: number, gauge: Gauge, height: number): Cells =>
  maskOf(model[id].body.map(stitcher(id, width, gauge)), height, undefined, true);

/** The stitches the model's whiskers are drawn in. */
const modelWhiskerCells = (id: FelineId, width: number, gauge: Gauge): Cell[] => {
  const st = stitcher(id, width, gauge);
  return model[id].whiskers.flatMap((w) => {
    const pts = w.map(st);
    return pts.slice(1).flatMap((p, i) => cellsAlong(pts[i], p));
  });
};

/** Each side's whiskers, top to bottom: their tips and roots out from the face's middle. */
const measure = (id: FelineId, width: number, gauge: Gauge, mid: number) => {
  const st = stitcher(id, width, gauge);
  const axis = mid + 0.5;
  const sides = new Map<number, { tip: Point; root: Point }[]>([
    [-1, []],
    [1, []],
  ]);
  for (const w of model[id].whiskers) {
    const pts = w.map(st);
    const [root, tip] = [pts[0], pts[pts.length - 1]];
    sides.get(tip[0] < axis ? -1 : 1)!.push({ tip: [Math.abs(tip[0] - axis), tip[1]], root: [Math.abs(root[0] - axis), root[1]] });
  }
  for (const ws of sides.values()) ws.sort((a, b) => a.tip[1] - b.tip[1]);
  return sides;
};

/** Each whisker's stitches, from its tip up until its line is in the head. */
const runs = (side: number, mid: number, ws: Whisker[], body: Cells): Cell[][] =>
  ws.map((w) => {
    const run: Cell[] = [];
    for (let r = w.t; r >= 0; r--) {
      const c = mid + side * out(w.q, r);
      if (body.has(c, r)) break;
      run.push([c, r]);
    }
    return run;
  });

/**
 * No whisker stitch touching the head below its root step, no stitch of the
 * ground shut in between a whisker and the head, each at least two steps
 * long, and each growing out of the head's side (its root no higher than
 * `topRow`).
 */
const clean = (rs: Cell[][], body: Cells, topRow?: number): boolean => {
  const all = new Cells(rs.flat());
  const red = (c: number, r: number) => body.has(c, r) || all.has(c, r);
  for (const run of rs) {
    if (run.length < 4) return false;
    const top = Math.min(...run.map(([, r]) => r));
    if (topRow !== undefined && top < topRow) return false;
    for (const [c, r] of run) {
      if (r <= top + 1) continue;
      for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) if (body.has(c + dc, r + dr)) return false;
    }
  }
  const near = new Cells();
  for (const [c, r] of all) for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) near.add([c + dc, r + dr]);
  for (const [c, r] of near) {
    if (red(c, r)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dc, dr]) => red(c + dc, r + dr))) return false;
  }
  return true;
};

/** The whiskers' spacing nearest the model's: tips T rows apart and lines Q apart, Q at least `spacing` - closer, two would touch at their steps - and T and Q alike odd or even, so every tip ends a whole step. */
const spacings = (spacing: number) => {
  const out: [number, number][] = [];
  for (let T = 2; T < 9; T++) for (let Q = spacing; Q < 12; Q++) if ((T - Q) % 2 === 0) out.push([T, Q]);
  return out;
};

/**
 * The whiskers' placements, the same either side: the two sides' model
 * whiskers averaged into one set. For each spacing, nearest the model's
 * first, the placement nearest the model's that `ok` passes, if any, and how
 * far it is from the model's.
 */
function* placements(id: FelineId, width: number, gauge: Gauge, mid: number, ok: (ws: Whisker[]) => boolean, spacing = 5): Generator<{ err: number; ws: Whisker[] } | undefined> {
  const m = measure(id, width, gauge, mid);
  const n = Math.min(m.get(-1)!.length, m.get(1)!.length);
  const sides = [-1, 1].map((s) => m.get(s)!.slice(0, n).map((w) => ({ q: 2 * w.tip[0] - w.tip[1] + 0.5, y: w.tip[1] })));
  const Tm = sides.reduce((s, ws) => s + (ws[n - 1].y - ws[0].y) / (n - 1), 0) / 2;
  const Qm = sides.reduce((s, ws) => s + (ws[0].q - ws[n - 1].q) / (n - 1), 0) / 2;
  const k = (n - 1) / 2;
  const yc = sides.flat().reduce((s, w) => s + w.y, 0) / (2 * n);
  const qc = sides.flat().reduce((s, w) => s + w.q, 0) / (2 * n);
  const off = ([T, Q]: [number, number]) => Math.abs(T - Tm) + Math.abs(Q - Qm);
  for (const [T, Q] of spacings(spacing).sort((a, b) => off(a) - off(b) || a[1] - b[1])) {
    const cands: [number, number, number][] = [];
    for (let t = Math.floor(yc - T * k) - 3; t < Math.floor(yc - T * k) + 4; t++)
      for (let q = round(qc + Q * k) - 4; q < round(qc + Q * k) + 5; q++)
        if ((q + t) % 2 === 0) cands.push([Math.abs(t + 0.5 - (yc - T * k)) + Math.abs(q - (qc + Q * k)) / 2, t, q]);
    cands.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const found = cands.map(([err, t0, q0]) => ({ err: off([T, Q]) + err, ws: Array.from({ length: n }, (_, i) => ({ q: q0 - Q * i, t: t0 + T * i })) })).find((p) => ok(p.ws));
    yield found;
  }
}

/**
 * The whiskers, the same either side: of the three spacings nearest the
 * model's, the placement nearest the model's that is clean on both sides;
 * where none of the three has one, the next nearest spacing's that does.
 */
const planMirrored = (id: FelineId, width: number, gauge: Gauge, mid: number, body: Cells, topRow: number): Whisker[] => {
  let best: { err: number; ws: Whisker[] } | undefined;
  let tried = 0;
  for (const p of placements(id, width, gauge, mid, (ws) => [-1, 1].every((s) => clean(runs(s, mid, ws, body), body, topRow)))) {
    if (tried++ >= 3 && best) break;
    if (p && (!best || p.err < best.err)) best = p;
  }
  if (!best) throw new CannotTidy(`no clean whiskers at width ${width}`);
  return best.ws;
};

/**
 * For each spacing, the placement nearest the model's that is clean on the
 * left, and on the right but for where its top whisker meets the head - which
 * the ear's joining it decides - the nearest of them first: for where no
 * placement is clean on both sides as the head is.
 */
const plansJoined = (id: FelineId, width: number, gauge: Gauge, mid: number, body: Cells, topRow: number): Whisker[][] =>
  [...placements(id, width, gauge, mid, (ws) => clean(runs(-1, mid, ws, body), body, topRow) && clean(runs(1, mid, ws, body).slice(1), body, topRow))]
    .filter((p) => p !== undefined)
    .sort((a, b) => a.err - b.err)
    .map((p) => p.ws);

/** The head's side as if the traced whisker roots were not in its outline (changes `g` and `body`). */
const cheeksWithoutWedges = (id: FelineId, width: number, gauge: Gauge, g: number[][], body: Cells) => {
  const drop = wedges[id] ?? [];
  if (!drop.length) return;
  const st = stitcher(id, width, gauge);
  const poly = model[id].body.filter((_, i) => !drop.includes(i)).map(st);
  const ys = drop.map((i) => st(model[id].body[i])[1]);
  const rows: [number, number] = [Math.floor(Math.min(...ys)) - 8, Math.ceil(Math.max(...ys)) + 8];
  const now = maskOf(poly, g.length, rows);
  const was = new Cells([...body].filter(([, r]) => rows[0] <= r && r <= rows[1]));
  const gone = [...was].filter(([c, r]) => !now.has(c, r));
  const come = [...now].filter(([c, r]) => !was.has(c, r));
  for (const [c, r] of gone) if (g[r][c] === RED) g[r][c] = GROUND;
  for (const [c, r] of come) if (g[r][c] === GROUND) g[r][c] = RED;
  for (const [c, r] of gone) body.delete(c, r);
  for (const cell of come) body.add(cell);
};

/**
 * The head's sides, over `rows`, the same either side of the face's middle:
 * each pair of stitches either side is the head's if, between them, the
 * outline (its traced whisker roots left out) covers at least half of them;
 * then no edge a lone row in or out. Changes `g` and `body`.
 */
const mirrorCheeks = (id: FelineId, width: number, gauge: Gauge, g: number[][], body: Cells, mid: number, rows: [number, number], face: Cells) => {
  const st = stitcher(id, width, gauge);
  const drop = wedges[id] ?? [];
  const poly = model[id].body.filter((_, i) => !drop.includes(i)).map(st);
  const edge = (r: number, side: number): number | undefined => {
    let o = 0;
    // Through the face's hole, if the row has one.
    while (!body.has(mid + side * (o + 1), r) && o < 40) o++;
    if (o >= 40) return undefined;
    while (body.has(mid + side * (o + 1), r)) o++;
    return o;
  };
  const E = new Map<number, [number, number, number]>();
  for (let r = rows[0]; r <= rows[1]; r++) {
    const [eL, eR] = [edge(r, -1), edge(r, 1)];
    if (eL === undefined || eR === undefined) continue;
    const [lo, hi] = [Math.min(eL, eR) - 2, Math.max(eL, eR) + 2];
    const cells: Cell[] = [];
    for (const s of [-1, 1]) for (let k = lo; k <= hi; k++) cells.push([mid + s * k, r]);
    const cov = coverage(poly, cells);
    let e = lo - 1;
    for (let k = lo; k <= hi; k++) {
      if ((cov.get(Cells.key(mid - k, r))! + cov.get(Cells.key(mid + k, r))!) / 2 >= 0.5) e = k;
      else break;
    }
    E.set(r, [e, lo, hi]);
  }
  const rs = [...E.keys()].sort((a, b) => a - b);
  for (let i = 1; i < rs.length - 1; i++) {
    const [a, b, c] = [E.get(rs[i - 1])![0], E.get(rs[i])![0], E.get(rs[i + 1])![0]];
    if (a === c && c !== b) E.set(rs[i], [a, E.get(rs[i])![1], E.get(rs[i])![2]]);
  }
  for (const [r, [e, lo, hi]] of E)
    for (const s of [-1, 1])
      for (let k = lo; k <= hi; k++) {
        const c = mid + s * k;
        if (face.has(c, r)) continue;
        if (k <= e) {
          body.add([c, r]);
          if (g[r][c] === GROUND) g[r][c] = RED;
        } else {
          body.delete(c, r);
          if (g[r][c] === RED) g[r][c] = GROUND;
        }
      }
};

/** How far out from the middle column the head reaches on the right in row r: the end of its first run of stitches out from the middle (in the ears' rows, the right ear's outer edge). */
const rightEdge = (g: number[][], mid: number, r: number): number => {
  const W = g[0].length;
  let k = 1;
  while (mid + k < W && g[r][mid + k] === GROUND) k++;
  while (mid + k + 1 < W && g[r][mid + k + 1] !== GROUND) k++;
  return k;
};

/** The right ear's lowest row: the first above the band under it, the head solid from the middle out. Its lowest two are its foot. */
const earBase = (g: number[][], mid: number, top: number): number => {
  let r = top - 1;
  while (r > 0 && g[r][mid + 1] !== GROUND) r--;
  return r;
};

/**
 * The line the right ear's own outer edge steps along, measured on the ear
 * itself - the band under it can reach further, and hide where the ear is:
 * over the four rows above its foot, which flares out into the band, the
 * outermost line it fits as well as any.
 */
const earLine = (g: number[][], mid: number, base: number): number => {
  // The ear's rows: clear of the middle, with a stitch on the right.
  const ear = (r: number) => r >= 0 && g[r][mid + 1] === GROUND && mid + rightEdge(g, mid, r) < g[0].length;
  let rs = [2, 3, 4, 5].map((i) => base - i).filter(ear);
  if (rs.length < 2) rs = [0, 1, 2, 3].map((i) => base - i).filter(ear);
  if (!rs.length) throw new CannotTidy("no right ear above the whiskers to join the top one to");
  const e = rs.map((r) => rightEdge(g, mid, r));
  const cost = (q: number) => rs.reduce((s, r, i) => s + Math.abs(e[i] - out(q, r)), 0);
  const qs = rs.map((r, i) => 2 * e[i] - r);
  let best = Math.min(...qs) - 2;
  for (let q = best + 1; q <= Math.max(...qs) + 2; q++) if (cost(q) <= cost(best)) best = q;
  return best;
};

/** The right ear moved out n stitches whole, from its base up to its tip, its border as thick as before. */
const earShift = (g: number[][], body: Cells, mid: number, n: number, base: number) => {
  const W = g[0].length;
  for (let r = base; r >= 0; r--) {
    let s = 1;
    while (mid + s < W && g[r][mid + s] === GROUND) s++;
    if (mid + s >= W) break;
    const e = rightEdge(g, mid, r);
    const row = [...g[r]];
    for (let j = s; j <= e; j++) {
      put(g, mid + j, r, GROUND);
      body.delete(mid + j, r);
    }
    for (let j = s; j <= e; j++) {
      put(g, mid + j + n, r, row[mid + j]);
      body.add([mid + j + n, r]);
    }
  }
};

/** The right ear's outer edge, from its lowest row up `rows` rows, taken in to the line q where it is beyond it. */
const earIn = (g: number[][], body: Cells, mid: number, q: number, base: number, rows = 6) => {
  for (let r = base; r > base - rows && r >= 0; r--) {
    // Measured once: taking a stitch off moves the edge.
    const e = Math.min(rightEdge(g, mid, r), g[0].length - 1 - mid);
    for (let k = out(q, r) + 1; k <= e; k++) {
      body.delete(mid + k, r);
      if (g[r][mid + k] === RED) g[r][mid + k] = GROUND;
    }
  }
};

/**
 * The right ear's outer edge filled out to the line q: its foot's two rows,
 * where it meets the band, where up to two stitches short of it; above, each
 * row a stitch short, up to the first row further in, where its tip rounds
 * off.
 */
const earOut = (g: number[][], body: Cells, mid: number, q: number, base: number) => {
  for (let r = base; r >= 0; r--) {
    const [e, o] = [rightEdge(g, mid, r), out(q, r)];
    const foot = r > base - 2;
    if (e >= o || (foot && e < o - 2)) continue;
    if (!foot && e < o - 1) return;
    for (let k = e + 1; k <= o; k++) {
      put(g, mid + k, r, RED);
      body.add([mid + k, r]);
    }
  }
};

/**
 * The band under the right ear - the head solid from the middle out, above
 * the whiskers' top row and on down through it - where it falls short of the
 * line q, filled out to it: all but its last row, where the top whisker
 * leaves the head, a stitch of the ground between them.
 */
const bandOut = (g: number[][], body: Cells, mid: number, q: number, top: number) => {
  const fill = (r: number) => {
    for (let k = rightEdge(g, mid, r) + 1; k <= out(q, r); k++) {
      put(g, mid + k, r, RED);
      body.add([mid + k, r]);
    }
  };
  for (let r = top - 1; r >= 0 && g[r][mid + 1] !== GROUND; r--) fill(r);
  let last = top - 1;
  while (last + 1 < g.length && g[last + 1][mid + 1] !== GROUND) last++;
  for (let r = top; r < last; r++) fill(r);
};

/**
 * The head's right side kept within the line q from row r0 down, until the
 * line leaves the head: stitches beyond it taken off, so the ear runs
 * straight on into the top whisker. Below the band, where the face's hole is
 * at the middle, the head's first run out from it is the cheek, trimmed to
 * the line - never taken off whole, where the line is in the hole.
 */
const followEar = (g: number[][], body: Cells, mid: number, q: number, r0: number, r1: number) => {
  for (let r = r0; r <= r1; r++) {
    const o = out(q, r);
    const e = rightEdge(g, mid, r);
    if (e < o) return;
    let s = 1;
    while (g[r][mid + s] === GROUND) s++;
    if (o < s) return;
    for (let k = o + 1; k <= e; k++) {
      body.delete(mid + k, r);
      if (g[r][mid + k] === RED) g[r][mid + k] = GROUND;
    }
  }
};

/** The back feline with its whiskers drawn again, and where they are, to check them by. */
export interface Whiskered {
  grid: number[][];
  /** The highest row a whisker grows from. */
  top: number;
  /** The line the right ear's outer edge runs on into the top whisker. */
  line: number;
  /** Each side's whiskers, top to bottom: each its stitches from its tip up to the head. */
  left: Cell[][];
  right: Cell[][];
}

/**
 * The back feline's head beside its face, and its whiskers, as pixel art: the
 * model's whiskers taken off, the head's sides the same either side of the
 * face's middle through the rows the whiskers grow from, and the whiskers
 * drawn again, alike and evenly spaced. On the right the ear's outer edge
 * runs straight on into the top whisker: of the ear's own line and the
 * whisker's, whichever is further in is moved out onto the other's - the
 * whisker, its tip kept as near its row as a whole step allows; or the ear,
 * whole stitches by moving it and the rest by filling its edge out - the band
 * between them filled out to the line too, and the head beyond it taken in.
 */
export const tidyWhiskers = (id: FelineId, width: number, gauge: Gauge, grid: number[][], mid: number, face: Cells): Whiskered => {
  const g = copy(grid);
  const [H, W] = [g.length, g[0].length];
  const body = bodyMask(id, width, gauge, H);
  for (const [c, r] of modelWhiskerCells(id, width, gauge)) if (r >= 0 && r < H && c >= 0 && c < W && !body.has(c, r) && g[r][c] === RED) g[r][c] = GROUND;
  cheeksWithoutWedges(id, width, gauge, g, body);
  const m = measure(id, width, gauge, mid);
  const top = Math.floor(Math.min(...[...m.values()].flat().map((w) => w.root[1])));
  const bottom = Math.max(...[...face].map(([, r]) => r));
  if (top < 6) throw new CannotTidy(`no room for the ears above the whiskers at width ${width}`);
  const base = earBase(g, mid, top);
  const qEar = earLine(g, mid, base);
  mirrorCheeks(id, width, gauge, g, body, mid, [top, bottom], face);
  // The ear and the top whisker joined on the line `line`: the whisker moved out onto it where the ear's is further out -
  // or, where the whisker isn't clean there, the ear's lower rows taken in to the whisker's, a stitch at most: further in,
  // the band under them and the ear above would stand out past it.
  const joined = (ws: Whisker[], line: number) => {
    const [gj, bj] = [copy(g), new Cells(body)];
    const right = ws.map((w) => ({ ...w }));
    if (line > ws[0].q) right[0] = { q: line, t: (line + ws[0].t) % 2 === 0 ? ws[0].t : ws[0].t + 1 };
    const n = Math.floor((line - qEar) / 2);
    if (n > 0) earShift(gj, bj, mid, n, base);
    earIn(gj, bj, mid, line, base);
    earOut(gj, bj, mid, line, base);
    bandOut(gj, bj, mid, line, top);
    followEar(gj, bj, mid, line, top - 2, bottom);
    return clean(runs(1, mid, right, bj), bj, top - 6) ? { gj, bj, ws, right, line } : undefined;
  };
  const join = (ws: Whisker[]) => {
    for (const line of qEar > ws[0].q ? (qEar - ws[0].q <= 2 ? [qEar, ws[0].q] : [qEar]) : [ws[0].q]) {
      const j = joined(ws, line);
      if (j) return j;
    }
  };
  let found: ReturnType<typeof join>;
  try {
    found = join(planMirrored(id, width, gauge, mid, body, top - 1));
  } catch (e) {
    if (!(e instanceof CannotTidy)) throw e;
  }
  // Where no placement is clean as the head is, or the nearest won't join the ear cleanly, the nearest that will - its right
  // top whisker meeting the head where the ear's joining it puts the head.
  if (!found) for (const ws of plansJoined(id, width, gauge, mid, body, top - 1)) if ((found = join(ws))) break;
  if (!found) throw new CannotTidy(`no clean whiskers at width ${width}`);
  const { gj: g2, bj: body2, ws, right, line } = found;
  const drawn = { left: runs(-1, mid, ws, body2), right: runs(1, mid, right, body2) };
  for (const run of [...drawn.left, ...drawn.right]) for (const [c, r] of run) put(g2, c, r, RED);
  return { grid: g2, top, line, ...drawn };
};
