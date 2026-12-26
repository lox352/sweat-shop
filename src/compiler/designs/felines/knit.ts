import type { Chart, ChartCell, DivideSegment, RoundSpec, Section, ShapingOp } from "../types";
import { decreaseEvenly, increaseEvenly, underarmDecrease } from "../writing";
import { type NeckBand, cuffBand, cuffCreature, hemBand, hemCreature, hemGap, mirrored, neckBands, sleeveFeline } from "./motifs";
import { type FelineId, GROUND, drawFeline } from "./raster";

/**
 * A feline jumper, knitted from the neck down: one of the tunic's felines on
 * the front, the other on the back, each as large as its piece has room for
 * and midway between a band of squared spirals round the neck and the
 * tunic's hem band round the waist, where there is room for the band too;
 * the band's creatures round each cuff too, over the tunic's lines there, the
 * two cuffs' running opposite ways; and above each cuff's band two of the
 * tunic's small felines, lying across the sleeve as they do on its own. See
 * motifs.ts for the neck's band on each construction.
 *
 * Two constructions:
 * - **Raglan.** The yoke grows at four raglan lines, each a marker with an
 *   increase either side of it, as Paul Klee's raglan does: a KBF before it
 *   and a KFB after, the front and back every time the yoke has a body
 *   increase, the sleeves every time it has a sleeve increase, each spread
 *   evenly down the yoke. The stitch either side of a marker climbs it, so
 *   each line is a band of two stitches, one from each panel. The front and back reach
 *   their full width only at the divide, so a feline rises into the yoke
 *   only as far as the front is wider than it, row by row.
 * - **Circular yoke.** The yoke grows in plain rounds, increased evenly all
 *   the way round, to its full count half way down, and then goes straight
 *   to the divide: a feline rises into that straight half of it, its front
 *   and back as wide there as below.
 *
 * Rows of a picture are knitted top first, from the neck down, and each round
 * runs left to right as the jumper is seen from the outside: so a feline's
 * top row is its first, and its stitches go on in the order they are seen.
 * The round begins at the middle of the back.
 *
 * Yarns: A the ground, B red, C cream, D gold.
 */

export type Construction = "raglan" | "yoke";

export interface Measured {
  chestCm: number;
  neckCm: number;
  yokeDepthCm: number;
  bodyLengthCm: number;
  upperArmCm: number;
  sleeveLengthCm: number;
  cuffCm: number;
}

/** A tension: stitches and rounds a centimetre. */
export interface Gauge {
  stitches: number;
  rounds: number;
}
/** The felines' own: 32 stitches and 38 rounds to 10cm. */
export const gauge: Gauge = { stitches: 3.2, rounds: 3.8 };
export const ribs = { neck: 9, hem: 14, cuff: 14 };
/** The rounds each rib has at a tension: as deep, in centimetres, as at the felines' own. */
export const ribsAt = (g: Gauge): typeof ribs => ({
  neck: Math.round((ribs.neck / gauge.rounds) * g.rounds),
  hem: Math.round((ribs.hem / gauge.rounds) * g.rounds),
  cuff: Math.round((ribs.cuff / gauge.rounds) * g.rounds),
});
/** Which feline goes where: the tunic's left-hand one on the front, its right-hand one on the back. */
export const felineOn = { front: "left", back: "right" } as const satisfies Record<string, FelineId>;

const GROUND_SLOT = "A";
const RED_SLOT = "B";
const SLOT_OF = ["A", "B", "C"];
const MOTIF_SLOT: Record<string, string> = { o: "A", ".": "B", c: "C", G: "D" };

/** The hem band at the waist, and the gap between a feline and the rib where there is none. */
const HEM_ROWS = hemBand.length;
/** Plain rounds between a sleeve's felines and its cuff band: on the tunic the tail's spiral all but touches the band. */
const ROUNDS_TO_CUFF_BAND = 3;
/** Plain rounds at least between the underarm and a sleeve's felines. */
const LEAST_ABOVE_FELINES = 2;
/** The stitches a sleeve's decrease round works at each end of it, beside the underarm: k1, k2tog there, and ssk, k1 here. A feline keeps clear of them. */
const DECREASE_ENDS = 2;
const GAP_ABOVE_RIB = 6;
/** Stitches left plain either side of a feline, at the narrowest its piece is beside it. */
const MARGIN = 2;
/** A waist band only where the felines are left at least this share of their piece's width. */
const BAND_KEEPS = 0.72;
/** Plain rows at least between a feline and the bands either side of it: two centimetres or so, to stand clear of them. */
const MIN_GAP = 8;
/** The most a round yoke's increase round grows it by: a tenth, so that the yoke widens smoothly. */
const STEP = 1.1;
/**
 * How far down a round yoke it reaches its full count: half way, the felines
 * rising into the straight half below. A round yoke grows all the way round,
 * so its increases cannot go where a feline is; and a feline below them two
 * thirds of the way down would be far nearer the waist than the neck.
 */
const FULL_AT = 0.5;

const nearest = (v: number, m: number) => Math.max(m, Math.round(v / m) * m);

/** "the start of the round", and each sleeve's: as the strip samplers mark them. */
export const startOfRound = "the start of the round";
/** A raglan's four lines, as the knitting panel names their markers, in the order the round reaches them from the middle of the back. */
export const raglanLines = [
  "the right back raglan line",
  "the right front raglan line",
  "the left front raglan line",
  "the left back raglan line",
] as const;
const sleeveStart = (piece: string) => `the start of the ${piece === "sleeve-left" ? "left" : "right"} sleeve's rounds`;

/** A round as knitted: each stitch's yarn, and a make-one before the stitch where marked. */
interface Row {
  slots: string[];
  /** For each stitch it leaves, whether it is a new one. */
  made?: boolean[];
  /**
   * Each new stitch made by working the stitch before it twice rather than as
   * a make-one from the bar: a KFB, or where marked here a KBF, its mirror,
   * whose new stitch stands to the right of it on the chart.
   */
  twice?: { kbf: boolean[] };
  /** A sleeve's round that takes two stitches out as it goes, in its own yarns: which of the stitches it leaves is a k2tog or an ssk. */
  taken?: Record<number, "k2tog" | "ssk">;
}

const plainRow = (n: number, slot = GROUND_SLOT): Row => ({ slots: Array(n).fill(slot) });
const isPlain = (row: Row) => !row.made?.some(Boolean) && !row.taken && row.slots.every((s) => s === row.slots[0]);

/** The counts a size is knitted to. */
export interface Counts {
  neck: number;
  body: number;
  underarm: number;
  /** The front's and the back's stitches, without the underarms. */
  half: number;
  /** Each sleeve's stitches at the divide. */
  held: number;
  upperArm: number;
  cuff: number;
  yokeRounds: number;
  bodyRounds: number;
  sleeveRounds: number;
}

/** The counts a size is knitted to at a tension: the felines' own, unless another is given. */
export const countsOf = (size: Measured, g: Gauge = gauge): Counts => {
  const ribs = ribsAt(g);
  const body = nearest(size.chestCm * g.stitches, 4);
  const underarm = Math.min(24, Math.max(8, nearest(body * 0.04, 2)));
  const upperArm = nearest(size.upperArmCm * g.stitches, 2);
  return {
    neck: nearest(size.neckCm * g.stitches, 2),
    body,
    underarm,
    half: (body - 2 * underarm) / 2,
    held: upperArm - underarm,
    upperArm,
    cuff: nearest(size.cuffCm * g.stitches, 2),
    yokeRounds: Math.round(size.yokeDepthCm * g.rounds) - ribs.neck,
    bodyRounds: Math.round(size.bodyLengthCm * g.rounds) - ribs.hem,
    sleeveRounds: Math.round(size.sleeveLengthCm * g.rounds) - ribs.cuff,
  };
};

/* ------------------------------------------------------------------ yokes */

/**
 * A yoke, before any feline: each row's count, its increases, and
 * where its front and back are - for a raglan its panels, for a round yoke
 * the whole round.
 */
interface Yoke {
  neck: number;
  /** For each row, the count it leaves. */
  counts: number[];
  /** For a raglan, each row's panels: the back's and front's width, each sleeve's, and which of them it increases. */
  panels?: { back: number; front: number; sleeve: number; body: boolean; sleeves: boolean }[];
  /** The neck's band, and the row it begins in. */
  trim: { from: number; band: NeckBand };
  /** For a raglan, where its band's spirals begin, and each panel's width there: the frame's straight sides. */
  frame?: { top: number; depth: number; front: number; sleeve: number };
  /** For a raglan, where its four lines' markers go in the neck's first round: after this many stitches of it. */
  lines?: number[];
}

/** Rounds `from` to `to` (of `n`), the `k` of them with an increase spread as evenly as whole rounds allow. */
const spread = (k: number, n: number, from = 0, to = n): Set<number> => {
  const span = to - from;
  const out = new Set<number>();
  for (let i = 0; i < k; i++) out.add(from + Math.min(span - 1, Math.floor(((i + 0.5) * span) / k)));
  if (out.size !== k) throw new Error(`cannot spread ${k} increases over ${span} rounds`);
  return out;
};

/** A raglan's neck shared out: a third each to the front and back, a sixth each to the sleeves, a marker between each two. */
/**
 * How many of a panel's stitches at each end climb the line beside it: its
 * last, the KBF's new stitch, worked into the one below it before the
 * marker; its first, the KFB, worked into the one below it after the marker.
 * The two, side by side, are the line, and both are the corner's diagonal.
 */
const LINE_SHARE = 1;

const raglanNeck = (c: Counts) => {
  const sleeve0 = 2 * Math.round(c.neck / 12);
  const front0 = 2 * Math.round((c.neck - 2 * sleeve0) / 4);
  return { sleeve0, front0, neck: 2 * front0 + 2 * sleeve0, bodyIncreases: (c.half - front0) / 2, sleeveIncreases: (c.held - sleeve0) / 2 };
};

/**
 * How deep a raglan's yoke is: the size's, or deeper where that would put a
 * body increase in more than three rounds of four - a big size's chest is far
 * more than its neck, and a raglan can only grow at its four lines. The body
 * is as much shorter, so the jumper is as long.
 */
export const raglanDepth = (c: Counts): number => Math.max(c.yokeRounds, Math.ceil(raglanNeck(c).bodyIncreases / 0.75) + 1);

/**
 * A raglan, its neck band seen from above: a square frame round the neck, its
 * sides the four panels and its corners the lines. Through the band's row of
 * spirals the lines increase every round, so each panel grows by a stitch at
 * each corner every round and each line runs out at forty-five degrees, in
 * stitches and rows: each corner of the frame a square as many rows deep as
 * the spirals are, the line its diagonal. The rounds above the spirals bring
 * each panel to whole spirals and the red between them, as many as they can,
 * and a stitch more at either end for the line beside it; below the band the
 * lines carry on, the front and back as often as they still need to reach
 * the chest and the sleeves the upper arm.
 */
const raglanYoke = (c: Counts, band: NeckBand): Yoke => {
  const { sleeve0, front0, neck } = raglanNeck(c);
  const n = c.yokeRounds;
  const top = band.rows.findIndex((row) => row.spirals);
  // The frame's corners are as deep as its rows of spirals and the red between them.
  const depth = band.rows.length - [...band.rows].reverse().findIndex((row) => row.spirals) - top;
  const [side, gap] = [band.spirals[0][0].length, band.gap];
  if (band.spirals.some((spiral) => spiral.length !== side || spiral[0].length !== side)) throw new Error("a raglan's spirals must all be as many rows deep as stitches wide");
  // A panel's width where the spirals begin: exactly whole spirals with `gap` between them and at either end, so that every gap round the frame is alike, and its two stitches that climb the lines - as many as the rounds above can grow it to and as leave the panel within `limit` at the band's foot.
  const fit = (w0: number, limit: number) => {
    let best: number | undefined;
    for (let k = 1; k * side + (k + 1) * gap + 2 * LINE_SHARE <= w0 + 2 * top; k++) {
      const width = k * side + (k + 1) * gap + 2 * LINE_SHARE;
      if (width >= w0 && (width - w0) % 2 === 0 && width + 2 * (depth - 1) <= limit) best = width;
    }
    if (best === undefined) throw new Error(`no whole spirals fit a raglan panel of ${w0}`);
    return best;
  };
  const [frontTop, sleeveTop] = [fit(front0, c.half), fit(sleeve0, c.held)];
  const below = top + depth;
  const [frontBelow, sleeveBelow] = [frontTop + 2 * (depth - 1), sleeveTop + 2 * (depth - 1)];
  // The last round before the divide has none, so the divide knits straight on from it.
  const [bodyLeft, sleevesLeft] = [(c.half - frontBelow) / 2, (c.held - sleeveBelow) / 2];
  if (bodyLeft < 0 || sleevesLeft < 0 || Math.max(bodyLeft, sleevesLeft) > n - 1 - below) throw new Error(`a raglan whose neck band leaves ${bodyLeft} and ${sleevesLeft} increases`);
  const every = Array.from({ length: depth - 1 }, (_, t) => top + 1 + t);
  const bodyAt = new Set([...spread((frontTop - front0) / 2, top), ...every, ...spread(bodyLeft, n - 1, below)]);
  const sleeveAt = new Set([...spread((sleeveTop - sleeve0) / 2, top), ...every, ...spread(sleevesLeft, n - 1, below)]);
  const counts: number[] = [];
  const panels: NonNullable<Yoke["panels"]> = [];
  let [fr, sl] = [front0, sleeve0];
  for (let i = 0; i < n; i++) {
    const [body, sleeves] = [bodyAt.has(i), sleeveAt.has(i)];
    if (body) fr += 2;
    if (sleeves) sl += 2;
    panels.push({ back: fr, front: fr, sleeve: sl, body, sleeves });
    counts.push(2 * fr + 2 * sl);
  }
  if (fr !== c.half || sl !== c.held) throw new Error("a raglan that does not reach its divide");
  const lines = [front0 / 2, front0 / 2 + sleeve0, front0 / 2 + sleeve0 + front0, front0 / 2 + 2 * sleeve0 + front0];
  return { neck, counts, panels, trim: { from: 0, band }, frame: { top, depth, front: frontTop, sleeve: sleeveTop }, lines };
};

/**
 * A round yoke: its neck band's rows of spirals in rays - as many spirals in
 * every row, each row's larger, so that they line up out from the neck -
 * each row at the count that goes round exactly that many spirals and their
 * gaps; that many, an even number, as keeps every row nearest what the yoke
 * would have half way down it if it grew evenly. Increase rounds in the red
 * above and between them, and below the band to the full count FULL_AT of
 * the way down, each growing the yoke by the same factor, at most STEP where
 * there are rounds enough.
 */
const circularYoke = (c: Counts, band: NeckBand): Yoke => {
  const total = 2 * c.half + 2 * c.held;
  const n = c.yokeRounds;
  const T = band.rows.length;
  const last = Math.max(T + 2, Math.round(n * FULL_AT));
  // What the yoke would have by row i, growing by the same factor each round to the full count by `last`.
  const evenly = (i: number) => c.neck * (total / c.neck) ** (Math.min(i + 1, last) / last);
  // Where the count is fixed: through each row of spirals, from its first round to its last; and from `last` on.
  const fixed: { from: number; to: number; count: number; repeat: number }[] = [];
  band.rows.forEach((row, i) => {
    if (!row.spirals) return;
    const run = fixed[fixed.length - 1];
    if (run && run.to === i && row.spirals.row > 0) run.to = i + 1;
    else fixed.push({ from: i, to: i + 1, count: 0, repeat: band.spirals[row.spirals.tier][0].length + band.gap });
  });
  // As many spirals in every row: the even number that keeps each row nearest an evenly grown yoke, and no row narrower than the neck.
  const misfit = (many: number) => Math.max(...fixed.map((run) => Math.abs(Math.log((many * run.repeat) / evenly((run.from + run.to - 1) / 2)))));
  let many = 2;
  for (let k = 2; k * fixed[fixed.length - 1].repeat <= total; k += 2) if (k * fixed[0].repeat >= c.neck && (many * fixed[0].repeat < c.neck || misfit(k) < misfit(many))) many = k;
  for (const run of fixed) run.count = many * run.repeat;
  fixed.push({ from: last, to: n, count: total, repeat: 0 });
  const counts: number[] = [];
  let [count, free] = [c.neck, 0];
  for (const run of fixed) {
    // The rounds since the last fixed stretch: increase rounds spread over them, each by the same factor.
    const rounds = run.from - free;
    const steps = run.count === count ? 0 : Math.min(rounds, Math.max(1, Math.ceil(Math.log(run.count / count) / Math.log(STEP))));
    if (run.count < count || (steps === 0 && run.count !== count)) throw new Error(`a round yoke from ${count} to ${run.count} in ${rounds} rounds`);
    const at = [...spread(steps, run.from, free)].sort((a, b) => a - b);
    const from = count;
    for (let i = free; i < run.from; i++) {
      const k = at.indexOf(i);
      if (k >= 0) count = k === steps - 1 ? run.count : 2 * Math.round((from * (run.count / from) ** ((k + 1) / steps)) / 2);
      counts.push(count);
    }
    for (let i = run.from; i < run.to; i++) counts.push(run.count);
    [count, free] = [run.count, run.to];
  }
  if (counts.length !== n || count !== total) throw new Error(`a round yoke that leaves ${count}, not ${total}`);
  return { neck: c.neck, counts, trim: { from: 0, band } };
};

/* ------------------------------------------------------------- the felines */

interface Placed {
  width: number;
  height: number;
  /** The yoke row the felines' top row is knitted in, counting the body's rows on from the yoke's. */
  top: number;
  /** Rows of the feline above the divide, in the yoke. */
  inYoke: number;
  /** Plain rows between the neck's band and a feline, and between it and the waist's (or the rib). */
  above: number;
  below: number;
  band: boolean;
  front: number[][];
  back: number[][];
}

/** How far a drawn feline reaches either side of its middle, row by row: for fitting it into a narrowing front. */
const reachOf = (grid: number[][]): number[] =>
  grid.map((row) => {
    const w = row.length;
    let reach = 0;
    row.forEach((v, x) => v !== GROUND && (reach = Math.max(reach, Math.abs(x + 0.5 - w / 2) + 0.5)));
    return reach;
  });

/** How many rows a feline drawn `width` stitches wide is. */
const heightOf = (id: FelineId, width: number, g: Gauge) => drawFeline(id, width, g, true).height;

/**
 * The felines as large as fits, each midway between the neck's band and the
 * waist's - as many plain rows above it as below, a row either way - and
 * within its front (and back) in every row: on a raglan, each row within the
 * front as wide as it is there; on a round yoke, below its last increase.
 * With the
 * waist band where that leaves the felines at least BAND_KEEPS of the width
 * they would have without it.
 */
const place = (c: Counts, yoke: Yoke, construction: Construction, g: Gauge): Placed => {
  const trimEnd = yoke.trim.from + yoke.trim.band.rows.length;
  const fit = (band: boolean): Placed | undefined => {
    const below = c.bodyRounds - (band ? HEM_ROWS : GAP_ABOVE_RIB);
    const span = yoke.counts.length - trimEnd + below;
    const tryWidth = (width: number): Placed | undefined => {
      const height = heightOf(felineOn.front, width, g);
      if (height + 2 * MIN_GAP > span) return undefined;
      const above = Math.floor((span - height) / 2);
      const top = trimEnd + above;
      const inYoke = Math.max(0, yoke.counts.length - top);
      const front = drawFeline(felineOn.front, width, g).grid;
      const back = drawFeline(felineOn.back, width, g).grid;
      const [rf, rb] = [reachOf(front), reachOf(back)];
      for (let r = 0; r < inYoke; r++) {
        const y = top + r;
        if (construction === "raglan") {
          if (2 * (Math.max(rf[r], rb[r]) + MARGIN) > yoke.panels![y].front) return undefined;
        } else if (yoke.counts[y] !== (yoke.counts[y - 1] ?? yoke.neck)) {
          // A round yoke grows all the way round, so no increase where the felines are.
          return undefined;
        }
      }
      return { width, height, top, inYoke, above, below: span - height - above, band, front, back };
    };
    // The widest that fits, by halving: what fits is every width up to some.
    let [lo, hi] = [15, (c.half - 2 * MARGIN) / 2];
    let best = tryWidth(2 * lo);
    if (!best) return undefined;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const found = tryWidth(2 * mid);
      if (found) [lo, best] = [mid, found];
      else hi = mid - 1;
    }
    return best;
  };
  const without = fit(false);
  if (!without) throw new Error("the front has no room for a feline between the neck's band and the rib");
  const withBand = fit(true);
  return withBand && withBand.width >= BAND_KEEPS * without.width ? withBand : without;
};

/**
 * The yoke with its neck band, and the felines under it: two rows of spirals
 * where the yoke has room for them, and one where it has not, as a child's
 * raglan has not.
 */
const laidOut = (c: Counts, construction: Construction, g: Gauge): { yoke: Yoke; placed: Placed } => {
  const under = (band: NeckBand) => {
    const yoke = construction === "raglan" ? raglanYoke(c, band) : circularYoke(c, band);
    return { yoke, placed: place(c, yoke, construction, g) };
  };
  try {
    return under(neckBands[construction]);
  } catch {
    // Where there is no room for one either, what that wants is told.
    return under(neckBands.single);
  }
};

/* ------------------------------------------------------------ the rows */

/**
 * A round yoke's increases from `from` stitches to `to`, as a mark on each
 * stitch of the round it leaves: make-ones spread evenly, half in each half
 * of the round, so the front stays opposite the middle of the back.
 */
const madeAround = (from: number, to: number): boolean[] => {
  const k = to - from;
  if (k % 2) throw new Error(`an odd ${k} increases cannot be shared between the round's halves`);
  // Places a make-one can go, before the old stitch at each: between the back's middle and the front's.
  const [lo, hi] = [1, from / 2];
  if (k / 2 > hi - lo) throw new Error(`${k / 2} increases in ${hi - lo} places`);
  const before = new Set<number>();
  for (let t = 0; t < k / 2; t++) {
    const j = lo + Math.floor(((t + 0.5) * (hi - lo)) / (k / 2));
    before.add(j);
    before.add(from - j);
  }
  const made: boolean[] = [];
  for (let j = 0; j < from; j++) {
    if (before.has(j)) made.push(true);
    made.push(false);
  }
  if (made.length !== to) throw new Error(`increasing ${from} to ${to} made ${made.length}`);
  return made;
};


/** Row `r` of a neck band all the way round `n` stitches, a whole number of its spirals and their gaps, one centred on the front. */
const bandRound = (band: NeckBand, r: number, n: number): string[] => {
  const line = band.rows[r];
  const out: string[] = Array(n).fill(MOTIF_SLOT[line.ground]);
  if (!line.spirals) return out;
  const spiral = band.spirals[line.spirals.tier];
  const w = spiral[0].length;
  const repeat = w + band.gap;
  if (n % repeat) throw new Error(`${n} stitches are not a whole number of spirals`);
  for (let t = 0; t < n / repeat; t++) {
    const left = n / 2 - Math.floor(w / 2) + t * repeat;
    [...spiral[line.spirals.row]].forEach((ch, x) => (out[(left + x) % n] = MOTIF_SLOT[ch]));
  }
  return out;
};


/**
 * Row `r` of a raglan's neck band, seen from above as a square frame: its
 * ground, or, `t` rounds into its rows of spirals, the frame's four sides
 * and four corners. Each panel's middle - its width where the spirals began,
 * less the stitch at either end that climbs a line - is a side, whole
 * spirals along it with `gap` between them and at either end; the `t`
 * stitches it has grown by at each end since are its halves of the
 * corners. Each corner is a square as deep as the rows of spirals and the
 * red between them, the line its diagonal, holding a spiral wherever a row
 * of them meets a row: the panel before the line knits the corner below the
 * diagonal, row `t` across to it, and the panel after the line the corner
 * above it, turned, column `t` down to it. The line is two stitches, one
 * from each panel, and both are the diagonal: knitted, the square folds
 * shut along it, each ring a chevron meeting itself across the line. A
 * spiral on the panel before the line's side of it faces as that panel's
 * own do, and one on the panel after the line's side as that panel's do. A
 * code for each stitch of the round, from the middle of the back.
 */
const frameRound = (band: NeckBand, frame: NonNullable<Yoke["frame"]>, r: number, p: NonNullable<Yoke["panels"]>[number]): string[] => {
  const n = 2 * p.back + 2 * p.sleeve;
  const t = r - frame.top;
  if (t < 0 || t >= frame.depth) return Array<string>(n).fill(band.rows[r].ground);
  const spiral = band.spirals[0];
  const [side, gap] = [spiral[0].length, band.gap];
  const rows = band.rows.filter((row) => row.spirals?.row === 0).length;
  // Where `d` rounds into the rows of spirals falls in a spiral's rows, or -1 in the red between them; and which row of spirals that is.
  const within = (d: number) => {
    const k = Math.floor(d / (side + gap));
    return k < rows && d - k * (side + gap) < side ? d - k * (side + gap) : -1;
  };
  const ring = (d: number) => Math.floor(d / (side + gap));
  // A corner, `x` across towards the line on the panel before it and `y` rounds down.
  const corner = (x: number, y: number) => {
    const [ax, ay] = [within(x), within(y)];
    if (ax < 0 || ay < 0) return ".";
    return ring(y) >= ring(x) ? spiral[ay][ax] : spiral[ax][side - 1 - ay];
  };
  const diagonal = corner(t, t);
  // A panel `width` wide where the spirals began, `t` grown at either end: its stitch of one line, its half of that corner, its side, its half of the next corner, its stitch of the next line.
  const panel = (width: number): string[] => {
    const middle = width - 2 * LINE_SHARE;
    const out = Array<string>(middle).fill(".");
    const ay = within(t);
    if (ay >= 0) for (let at = gap; at + side <= middle; at += side + gap) [...spiral[ay]].forEach((ch, x) => (out[at + x] = ch));
    const after = Array.from({ length: t }, (_, j) => corner(t, t - 1 - j));
    const before = Array.from({ length: t }, (_, e) => corner(e, t));
    return [diagonal, ...after, ...out, ...before, diagonal];
  };
  const back = panel(frame.front);
  const front = panel(frame.front);
  const sleeve = panel(frame.sleeve);
  if (back.length !== p.back || sleeve.length !== p.sleeve) throw new Error(`a raglan's frame of ${back.length} and ${sleeve.length}, its panels ${p.back} and ${p.sleeve}`);
  // From the middle of the back: its right half, a sleeve, the front, a sleeve, the back's left half, a marker between each two.
  return [...back.slice(p.back / 2), ...sleeve, ...front, ...sleeve, ...back.slice(0, p.back / 2)];
};

/** The yoke's rows, each its yarns and its increases, the neck's band and the felines laid in. */
const yokeRows = (yoke: Yoke, placed: Placed, construction: Construction): Row[] => {
  const rows: Row[] = [];
  let count = yoke.neck;
  yoke.counts.forEach((to, i) => {
    let row: Row;
    if (construction === "raglan") {
      const p = yoke.panels![i];
      // The round from the middle of the back: half the back, a sleeve, the front, a sleeve, the back's other half, a marker between each two.
      const parts: [number, boolean, boolean][] = [
        [p.back / 2, false, p.body],
        [p.sleeve, p.sleeves, p.sleeves],
        [p.front, p.body, p.body],
        [p.sleeve, p.sleeves, p.sleeves],
        [p.back / 2, p.body, false],
      ];
      // Each panel grows from its own stitches either side of a marker, as Paul Klee's raglan does: a KBF in its last stitch before it, a KFB in its first after it, the new stitches leaning away from it.
      const [made, kbf]: boolean[][] = [[], []];
      for (const [w, first, last] of parts)
        for (let k = 0; k < w; k++) {
          made.push((first && k === 1) || (last && k === w - 1));
          kbf.push(last && k === w - 1);
        }
      row = { slots: Array(to).fill(GROUND_SLOT), made, twice: { kbf } };
      const { band, from } = yoke.trim;
      const r = i - from;
      if (r >= 0 && r < band.rows.length) row.slots = frameRound(band, yoke.frame!, r, p).map((ch) => MOTIF_SLOT[ch]);
    } else {
      row = to === count ? plainRow(to) : { slots: Array(to).fill(GROUND_SLOT), made: madeAround(count, to) };
      const r = i - yoke.trim.from;
      if (r >= 0 && r < yoke.trim.band.rows.length) row.slots = bandRound(yoke.trim.band, r, to);
    }
    if (i >= placed.top) withFelines(row.slots, placed, i - placed.top);
    rows.push(row);
    count = to;
  });
  return rows;
};

/**
 * The round a feline's row `r` of the back's right half - seen from outside,
 * the half that begins the round - is knitted in: a round after its left
 * half, which ends the round before.
 *
 * A round knitted in the round is a turn of a helix, not a ring: each stitch
 * a little lower than the one before, so the last stitch of a round sits
 * level with the first of the next. The round begins at the middle of the
 * back, and the back's feline straddles it, its left half the end of one
 * round and its right half the start of the next; drawn in the same round,
 * the right half would stand a round higher than the left, a step down the
 * middle of the back. Jogged down a round, the two meet level.
 */
const BACK_JOG = 1;

/** A feline's row laid in, centred on the front and on the middle of the back: its stitches only, the ground between them left as it is. The back's right half is jogged down BACK_JOG rounds. */
const withFelines = (slots: string[], placed: Placed, r: number) => {
  const n = slots.length;
  const w = placed.width;
  const within = (row: number) => row >= 0 && row < placed.height;
  if (within(r)) {
    placed.front[r].forEach((v, x) => v !== GROUND && (slots[n / 2 - w / 2 + x] = SLOT_OF[v]));
    // The left half, which ends the round.
    placed.back[r].forEach((v, x) => x < w / 2 && v !== GROUND && (slots[n - w / 2 + x] = SLOT_OF[v]));
  }
  // The right half, which begins it: the row before, a round late.
  const late = r - BACK_JOG;
  if (within(late)) placed.back[late].forEach((v, x) => x >= w / 2 && v !== GROUND && (slots[x - w / 2] = SLOT_OF[v]));
};

/* ------------------------------------------------------------- the writing */

/** A chart's cells, one object for each yarn and symbol, shared: a jumper's charts have hundreds of thousands. */
const cells = new Map<string, ChartCell>();
const cellOf = (slot: string, symbol?: "m1" | "kfb" | "kbf" | "k2tog" | "ssk"): ChartCell => {
  const key = `${slot}${symbol ?? ""}`;
  let cell = cells.get(key);
  if (!cell) cells.set(key, (cell = Object.freeze(symbol ? { slot, symbol } : { slot })));
  return cell;
};

/** Rounds as specs: plain runs as rounds, shaping rounds as shaping, the rest as one chart per run of patterned rounds. */
/** What the stitch before new stitch `j` is worked as, to make it. */
const forkOf = (r: Row, j: number): "kfb" | "kbf" => (r.twice?.kbf[j] ? "kbf" : "kfb");

class Writer {
  specs: RoundSpec[] = [];
  charts: Chart[] = [];
  private run: Row[] = [];
  constructor(
    private readonly id: string,
    private readonly name: string,
  ) {}

  private flush() {
    if (!this.run.length) return;
    const id = `${this.id}-${this.charts.length + 1}`;
    const rows: ChartCell[][] = this.run.map((r) =>
      r.slots.map((slot, j) => cellOf(slot, r.taken?.[j] ?? (r.made?.[j] ? "m1" : r.twice && r.made?.[j + 1] ? forkOf(r, j + 1) : undefined))),
    );
    this.charts.push({ id, name: this.name, rows });
    this.specs.push({ type: "chart", chart: id, rows: [1, rows.length], repeats: 1 });
    this.run = [];
  }

  row(r: Row, from: number) {
    const to = r.slots.length;
    if (isPlain(r) && to === from) {
      this.flush();
      const last = this.specs[this.specs.length - 1];
      if (last?.type === "rounds" && last.slot === r.slots[0] && !last.sequence) this.specs[this.specs.length - 1] = { ...last, count: last.count + 1 };
      else this.specs.push({ type: "rounds", count: 1, slot: r.slots[0] });
    } else if (!r.taken && r.slots.every((s) => s === r.slots[0])) {
      this.flush();
      const ops: ShapingOp[] = [];
      let run = 0;
      const made = r.made!;
      for (let j = 0; j < made.length; j++) {
        // A KFB or KBF makes the stitch it works and the new one after it; a make-one only the new one.
        const fork = r.twice && made[j + 1];
        if (!made[j] && !fork) {
          run++;
          continue;
        }
        if (run) ops.push({ work: "k", times: run });
        run = 0;
        if (fork) {
          ops.push({ work: forkOf(r, j + 1) });
          j++;
        } else ops.push({ work: "m1" });
      }
      if (run) ops.push({ work: "k", times: run });
      this.specs.push({ type: "shaping", slot: r.slots[0], ops, to });
    } else this.run.push(r);
  }

  push(spec: RoundSpec) {
    this.flush();
    this.specs.push(spec);
  }

  done() {
    this.flush();
    return this.specs;
  }
}

export interface Knitted {
  sections: Section[];
  charts: Chart[];
  checks: Record<string, number>;
  /** What was laid out, for the tests and the story. */
  placed: Omit<Placed, "front" | "back">;
  counts: Counts;
  cuffBand: { count: number; repeats: number };
  /** The sleeve's felines: the taper's round their first row is knitted in, the sleeve's count there and after their last, and how many stitches each stands from the middle of the round, the top of the arm. */
  sleeveFelines: { from: number; count: number; to: number; apart: number };
  /** The neck's band, and the yoke row after the short rows it begins in. */
  trim: Yoke["trim"];
}

/**
 * The cuff band's count: whole repeats of the creature and the red between
 * it and the next - two stitches at least, as at the hem, and no more than
 * fourteen - near a quarter more than the cuff, an even number.
 */
export const cuffBandOf = (cuff: number): { count: number; repeats: number; gap: number } => {
  const w = cuffCreature[0].length;
  let best = { count: 0, repeats: 0, gap: 0 };
  for (const repeats of [2, 3, 4])
    for (let gap = hemGap; gap <= 14; gap++) {
      const count = repeats * (w + gap);
      if (count % 2) continue;
      if (!best.count || Math.abs(count - cuff * 1.25) < Math.abs(best.count - cuff * 1.25)) best = { count, repeats, gap };
    }
  return best;
};

/** A size knitted whole, at a tension: the felines' own, unless another is given. */
export const knit = (size: Measured, construction: Construction, prefix: string, g: Gauge = gauge): Knitted => {
  const ribs = ribsAt(g);
  const graded = countsOf(size, g);
  const deeper = construction === "raglan" ? raglanDepth(graded) - graded.yokeRounds : 0;
  const c = { ...graded, yokeRounds: graded.yokeRounds + deeper, bodyRounds: graded.bodyRounds - deeper };
  const { yoke, placed } = laidOut(c, construction, g);

  /* ---------------------------------------------------------------- yoke */
  const yw = new Writer(`${prefix}yoke`, "Yoke");
  let count = yoke.neck;
  for (const row of yokeRows(yoke, placed, construction)) {
    yw.row(row, count);
    count = row.slots.length;
  }
  const yokeSpecs: RoundSpec[] = [
    { type: "castOn", count: yoke.neck, slot: RED_SLOT, fabric: "rib", check: "neck" },
    { type: "join" },
    {
      type: "rounds",
      count: ribs.neck,
      slot: RED_SLOT,
      sequence: ["k", "p"],
      fabric: "rib",
      // A raglan's lines are only markers, with an increase either side of each: placed here, taken off at the divide.
      markers: [{ after: 0, place: startOfRound }, ...(yoke.lines ?? []).map((after, k) => ({ after, place: raglanLines[k] }))],
    },
    { type: "needles", to: "main" },
    // The back neck's short rows in the red of the band's first rounds, which they run on into: the back of the neck rises in the band's own red, not in a wedge of the ground between it and the rib.
    { type: "shortRows", first: Math.round(yoke.neck * 0.16), extend: Math.round(yoke.neck * 0.05), pairs: 3, slot: RED_SLOT },
    ...yw.done(),
  ];
  yokeSpecs[yokeSpecs.length - 1] = { ...yokeSpecs[yokeSpecs.length - 1], check: "yoke" };

  /* ---------------------------------------------------------------- body */
  const bodyCount = 2 * c.half + 2 * c.underarm;
  // The body's rows from the divide down, the felines laid in, then the waist band.
  const bodyRows: Row[] = [];
  const bandStart = placed.band ? c.bodyRounds - HEM_ROWS : c.bodyRounds;
  const yokeLength = yoke.counts.length;
  for (let i = 0; i < c.bodyRounds; i++) {
    let row = plainRow(bodyCount);
    withFelines(row.slots, placed, yokeLength + i - placed.top);
    if (i >= bandStart) row = { slots: hemRow(i - bandStart, bodyCount, bodyCount / 2) };
    bodyRows.push(row);
  }
  // The divide round knits the first of them, its underarms cast on in the ground.
  const first = bodyRows[0].slots;
  const work = (from: number, n: number): DivideSegment => ({ work: n, slots: first.slice(from, from + n) });
  const bw = new Writer(`${prefix}body`, "Body");
  bodyRows.slice(1).forEach((row) => bw.row(row, bodyCount));
  const bodySpecs: RoundSpec[] = [
    {
      type: "divide",
      slot: GROUND_SLOT,
      segments: [
        work(0, c.half / 2),
        ...(yoke.lines ? [{ remove: raglanLines[0] }] : []),
        { hold: "sleeve-right", count: c.held, castOn: c.underarm, ...(yoke.lines ? { thenRemove: raglanLines[1] } : {}) },
        work(c.half / 2 + c.underarm, c.half),
        ...(yoke.lines ? [{ remove: raglanLines[2] }] : []),
        { hold: "sleeve-left", count: c.held, castOn: c.underarm, ...(yoke.lines ? { thenRemove: raglanLines[3] } : {}) },
        work(c.half / 2 + c.underarm + c.half + c.underarm, c.half / 2),
      ],
      check: "body",
    },
    ...bw.done(),
    { type: "needles", to: "rib" },
    { type: "rounds", count: ribs.hem, slot: RED_SLOT, sequence: ["k", "p"], fabric: "rib", check: "hem" },
    { type: "bindOff", slot: RED_SLOT, fabric: "rib", sequence: ["k", "p"] },
  ];

  /* ------------------------------------------------------------- sleeves */
  const band = cuffBandOf(c.cuff);
  // After the pick-up round: the taper, the cuff band, and a round of red that gathers it in to the cuff's rib.
  const taper = c.sleeveRounds - 1 - cuffBand.length - 1;
  const decreases = (c.upperArm - band.count) / 2;
  if (!Number.isInteger(decreases) || decreases < 0) throw new Error(`a sleeve of ${c.upperArm} cannot taper to a band of ${band.count}`);
  /*
   * Two of the tunic's small felines round the sleeve, just above the cuff
   * band: one on the front of the arm and one on the back, lying across it
   * as on the tunic's sleeve, and one following the other round it as the
   * band's creatures do - the one on the front with its head to the top of
   * the arm, the middle of the round, and its tail to the underarm; the one
   * on the back with its tail to the top of the arm, after the first one's
   * head, and its head to the underarm - each in the middle of its half of
   * the round where they end. The left sleeve's are the right sleeve's in a
   * mirror, so they go round the two sleeves opposite ways.
   *
   * The sleeve goes on tapering through them, a decrease round in its
   * felines' own yarns: its two decreases are beside the underarm, and take
   * stitches from between one feline's tail and the other's head. Only a
   * decrease that would leave them no room there waits, and is worked in
   * the plain rounds between the felines and the band.
   */
  const [felineRows, felineStitches] = [sleeveFeline.length, sleeveFeline[0].length];
  const apart = Math.floor((band.count / 2 - felineStitches) / 2);
  if (apart < 1) throw new Error(`a sleeve's band of ${band.count} has no room for its two felines`);
  const felinesFrom = taper - ROUNDS_TO_CUFF_BAND - felineRows;
  // The count a decrease round among the felines must leave at least: each feline, its place from the top of the arm, and the decrease's own stitches.
  const roomAt = 2 * (felineStitches + apart + DECREASE_ENDS);
  const after = Math.min(decreases, Math.max(0, (roomAt - band.count) / 2));
  if (after > ROUNDS_TO_CUFF_BAND - 1) throw new Error(`a sleeve whose band of ${band.count} wants ${after} decreases between its felines and it`);
  // The first decrease some rounds below the underarm; sooner on a sleeve so short that its felines begin there.
  const taperFrom = Math.min(6, Math.floor(taper / 6), felinesFrom);
  if (taperFrom < LEAST_ABOVE_FELINES) throw new Error(`a sleeve of ${c.sleeveRounds} rounds has no room for its felines`);
  const decreaseAt = new Set([...spread(decreases - after, taper, taperFrom, felinesFrom + felineRows), ...Array.from({ length: after }, (_, k) => felinesFrom + felineRows + k)]);
  let [felinesCount, felinesTo] = [c.upperArm, c.upperArm];
  // A sleeve's taper: the same rounds and decreases for both, the felines' rounds the right sleeve's or their mirror image.
  const taperOf = (piece: string, name: string, mirror: boolean): Writer => {
    const sw = new Writer(`${prefix}${piece}`, name);
    let n = c.upperArm;
    for (let i = 0; i < taper; i++) {
      const r = i - felinesFrom;
      const among = r >= 0 && r < felineRows;
      const decrease = decreaseAt.has(i);
      if (decrease) n -= 2;
      if (r === 0) felinesCount = n;
      if (r === felineRows - 1) felinesTo = n;
      if (among) sw.row({ slots: sleeveFelinesRound(r, n, apart, mirror), ...(decrease ? { taken: { 1: "k2tog", [n - 2]: "ssk" } } : {}) }, n + (decrease ? 2 : 0));
      else if (decrease) sw.push({ type: "shaping", slot: GROUND_SLOT, ops: underarmDecrease, to: n });
      else sw.row(plainRow(n), n);
    }
    if (n !== band.count) throw new Error(`a sleeve that tapers to ${n}, not its band's ${band.count}`);
    sw.done();
    return sw;
  };
  const tapers: Record<string, Writer> = {
    "sleeve-right": taperOf("sleeve-right", "Right sleeve", false),
    "sleeve-left": taperOf("sleeve-left", "Left sleeve", true),
  };
  // The cuff's band: the right sleeve's as on the tunic's sleeve, the left one's its mirror image, so the creatures go round the two cuffs opposite ways.
  const cuffCharts: Record<string, Chart> = {
    "sleeve-right": { id: `${prefix}cuff-right`, name: "Right cuff band", rows: cuffRows(band.gap, false) },
    "sleeve-left": { id: `${prefix}cuff-left`, name: "Left cuff band", rows: cuffRows(band.gap, true) },
  };
  const gather: RoundSpec =
    band.count > c.cuff
      ? { type: "shaping", slot: RED_SLOT, ops: decreaseEvenly(band.count, c.cuff), to: c.cuff }
      : band.count < c.cuff
        ? { type: "shaping", slot: RED_SLOT, ops: increaseEvenly(band.count, c.cuff), to: c.cuff }
        : { type: "rounds", count: 1, slot: RED_SLOT };
  const sleeveSection = (piece: string, label: string): Section => {
    const [firstRound, ...rest] = tapers[piece].specs;
    if (firstRound.type !== "rounds" && firstRound.type !== "shaping") throw new Error("a sleeve's second round is a round of stitches");
    return {
      label,
      piece,
      rounds: [
        { type: "piece", held: piece, before: c.underarm / 2, after: c.underarm / 2, slot: GROUND_SLOT, check: `${piece}:top` },
        { ...firstRound, markers: [{ after: 0, place: sleeveStart(piece) }] },
        ...rest,
        { type: "chart", chart: cuffCharts[piece].id, rows: [1, cuffCharts[piece].rows.length] },
        gather,
        { type: "needles", to: "rib" },
        { type: "rounds", count: ribs.cuff, slot: RED_SLOT, sequence: ["k", "p"], fabric: "rib", check: `${piece}:cuff` },
        { type: "bindOff", slot: RED_SLOT, fabric: "rib", sequence: ["k", "p"] },
      ],
    };
  };

  const { front: _front, back: _back, ...summary } = placed;
  void _front;
  void _back;
  return {
    sections: [
      { label: "Yoke", piece: "yoke", rounds: yokeSpecs },
      { label: "Body", piece: "body", rounds: bodySpecs },
      sleeveSection("sleeve-left", "Left sleeve"),
      sleeveSection("sleeve-right", "Right sleeve"),
    ],
    charts: [...yw.charts, ...bw.charts, ...tapers["sleeve-left"].charts, cuffCharts["sleeve-left"], ...tapers["sleeve-right"].charts, cuffCharts["sleeve-right"]],
    checks: {
      neck: yoke.neck,
      yoke: 2 * c.half + 2 * c.held,
      body: bodyCount,
      hem: bodyCount,
      "sleeve-left:top": c.upperArm,
      "sleeve-left:cuff": c.cuff,
      "sleeve-right:top": c.upperArm,
      "sleeve-right:cuff": c.cuff,
    },
    placed: summary,
    counts: c,
    cuffBand: { count: band.count, repeats: band.repeats },
    sleeveFelines: { from: felinesFrom, count: felinesCount, to: felinesTo, apart },
    trim: yoke.trim,
  };
};

/**
 * A round of the hem band, `n` stitches from the beginning of the round at
 * the middle of the back: the creatures nose to tail as on the tunic - as
 * many as go round with hemGap stitches of red at least between each and the
 * next - spread evenly, one of them under the middle of the front, a stitch
 * ahead of it; and under them the band's two gold lines.
 *
 * A stitch ahead, towards their heads, for the beginning of the round, where
 * each round steps up onto the next. Where the creatures are an even number,
 * one of them is over it, and it runs down the back of that one's upper
 * front foot, between the foot and the red behind it, not a stitch into the
 * foot; where they are odd, it falls between two of them.
 */
export const hemRow = (r: number, n: number, frontMiddle: number): string[] => {
  const line = hemBand[r];
  const out: string[] = Array(n).fill(MOTIF_SLOT[line.ground]);
  if (line.creature === undefined) return out;
  const row = hemCreature[line.creature];
  const w = row.length;
  const creatures = Math.floor(n / (w + hemGap));
  for (let k = 0; k < creatures; k++) {
    const start = Math.round(frontMiddle - w / 2 + (k * n) / creatures) - 1;
    for (let x = 0; x < w; x++) out[(((start + x) % n) + n) % n] = MOTIF_SLOT[row[x]];
  }
  return out;
};

/**
 * A round of the sleeve's felines, `n` stitches from the underarm: two of
 * the one as drawn, one following the other round the sleeve. The first is
 * after the middle of the round, the top of the arm, `apart` stitches from
 * it with its head towards it; the second before the middle, its tail as
 * far from it and its head towards the underarm. That is the right sleeve's
 * round, the feline on the front of the arm as on the tunic's; the left
 * sleeve's is its mirror image.
 */
const sleeveFelinesRound = (r: number, n: number, apart: number, mirror: boolean): string[] => {
  const out: string[] = Array(n).fill(GROUND_SLOT);
  const w = sleeveFeline[r].length;
  [...sleeveFeline[r]].forEach((ch, x) => {
    if (ch === "o") return;
    out[n / 2 + apart + x] = out[n / 2 - apart - w + x] = MOTIF_SLOT[ch];
  });
  return mirror ? out.reverse() : out;
};

/**
 * A cuff band's rows, one repeat: the creature with `gap` stitches of the
 * band's red shared either side of it, and the tunic's lines under it. As
 * on the tunic's sleeve, or its mirror image for the other one.
 */
const cuffRows = (gap: number, mirror: boolean): ChartCell[][] => {
  const creature = mirror ? mirrored(cuffCreature) : cuffCreature;
  const w = creature[0].length + gap;
  const left = mirror ? Math.ceil(gap / 2) : Math.floor(gap / 2);
  return cuffBand.map((line) => Array.from({ length: w }, (_, x) => cellOf(MOTIF_SLOT[line.creature === undefined ? line.ground : (creature[line.creature][x - left] ?? line.ground)])));
};
