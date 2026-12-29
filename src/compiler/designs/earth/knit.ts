import type { Measurements, SizeAbout, Tension } from "../../../pattern/design";
import type { DivideSegment, MarkerAt, RoundSpec, Section, ShapingOp } from "../types";
import { Shaper, bodyFor } from "../wool-week/strips/body";
import { children } from "../wool-week/strips/design";

/**
 * The knitting of an Earth jumper, worked out from a size's measurements, a
 * tension, a way of shaping the yoke and a neck: jumpers.whichlooklike.earth's
 * own grading.
 *
 * There is no chart. Every stitch is written in one yarn, and the Earth says
 * which each is in once all of them are knitted (see globe/lay): it is a
 * picture of the whole jumper, and where a stitch is on the globe is known
 * only when the stitches round it are. So the knitting depends on nothing but
 * what changes the stitch counts.
 *
 * All are knitted from the neck down in one piece: a ribbed neck, or none;
 * German short rows to raise the back of it; the yoke; a dividing round that
 * puts the sleeves on hold and casts on the underarms; the body to a ribbed
 * hem; then each sleeve, picked up round its underarm and decreased to a
 * ribbed cuff. They differ only in where the yoke grows:
 *
 * - **raglan**: in four lines from the neck to the underarms, two stitches at
 *   each line in a round, the body's panels and the sleeves' each as often as
 *   they need to arrive at their own widths together;
 * - **fitted**: evenly down the yoke, each round's new stitches put where
 *   bodies have the room for them, over the shoulders and the top of the
 *   chest (see wool-week/strips/body);
 * - **round**: the same counts in the same rounds, all of them evenly round.
 */

export type Construction = "raglan" | "fitted" | "round";

/**
 * The neck's edge: a band of k1, p1 rib, or none - one plain
 * round to set the markers in and straight into the short rows, the yoke as
 * deep as ever, so the rounds the rib had are the yoke's. The edge rolls over a little, as plain knitting does.
 */
export type Neck = "rib" | "plain";

/** Every stitch's yarn, until the Earth is laid. */
const SLOT = "A";
/** The marker placed for the beginning of the round, at the middle of the back, which the rounds are counted from. */
const startOfRound = "the start of the round";
/** The fabric of the ribs, narrower than the rest: see the design's tensions. */
const RIB = "rib";

/** The counts a size comes to, and the rounds each part takes. */
export interface Counts {
  neck: number;
  body: number;
  underarm: number;
  /** The front's stitches at the divide, and the back's. */
  half: number;
  /** Each sleeve's held stitches, and the sleeve's first round with its underarm picked up. */
  sleeve: number;
  top: number;
  cuff: number;
  yoke: number;
  /** Rounds of the neck's rib: with no rib, the one plain round that places the markers. */
  neckRib: number;
  /** Yoke rounds after the short rows, before the dividing round. */
  yokeRounds: number;
  bodyRounds: number;
  hemRib: number;
  sleeveRounds: number;
  cuffRib: number;
}

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);
/** The nearest number to `value` that is even, or odd, like `like`. */
const sameParity = (value: number, like: number) => {
  const n = Math.round(value);
  return (n - like) % 2 === 0 ? n : n + (value > n ? 1 : -1);
};

export const countsFor = (m: Measurements, tension: Tension): Counts => {
  const st = tension.stitchesPer10cm / 10;
  const rd = tension.roundsPer10cm / 10;
  const body = Math.round((m.chestCm * st) / 4) * 4;
  // About four per cent of the body, and even, so a sleeve can begin at its middle.
  const underarm = Math.min(20, Math.max(6, even(body * 0.04)));
  const half = (body - 2 * underarm) / 2;
  const top = even(m.upperArmCm * st);
  const sleeve = top - underarm;
  const neckRib = Math.max(6, Math.round(2.5 * rd));
  // The short rows add six rows at the back but none at the front, where the yoke is measured.
  const yokeRounds = Math.round(m.yokeDepthCm * rd) - neckRib - 1;
  if (yokeRounds < 3) throw new Error("the yoke has no rounds left under its neck at this tension: more rounds to 10cm will do it");
  const rib = Math.max(8, Math.round(5 * rd));
  return {
    neck: even(m.neckCm * st),
    body,
    underarm,
    half,
    sleeve,
    top,
    cuff: sameParity(m.cuffCm * st, top),
    yoke: 2 * half + 2 * sleeve,
    neckRib,
    yokeRounds,
    bodyRounds: Math.round(m.bodyLengthCm * rd) - 1,
    hemRib: rib,
    sleeveRounds: Math.round(m.sleeveLengthCm * rd),
    cuffRib: rib,
  };
};

/** A round of `count` stitches with new ones at `made` (its indices), as shaping ops: knits, and a make-one at each new place. */
const opsFor = (count: number, made: Set<number>): ShapingOp[] => {
  const ops: ShapingOp[] = [];
  let run = 0;
  for (let i = 0; i < count; i++) {
    if (made.has(i)) {
      if (run) ops.push({ work: "k", times: run });
      run = 0;
      ops.push({ work: "m1" });
    } else run++;
  }
  if (run) ops.push({ work: "k", times: run });
  return ops;
};

/** Spread `add` new stitches evenly through a round that will have `count`: their indices in it. */
const evenly = (count: number, add: number, offset: number): Set<number> => {
  const at = new Set<number>();
  for (let j = 0; j < add; j++) at.add(Math.min(count - 1, Math.floor(((j + offset) * count) / add)));
  return at;
};

const shortRowsFor = (neck: number) => ({ first: Math.round(neck * 0.16), extend: Math.round(neck * 0.05), pairs: 3 });

/**
 * The counts of a round or a fitted yoke, round by round after the short rows:
 * growing from the neck to the yoke's count by about two thirds of the way
 * down - a yoke is a cone over the shoulders and a band round the chest and
 * arms below them - in an increase round every third round.
 */
const roundYokeCounts = (c: Counts): number[] => {
  const every = 3;
  const growing = Math.max(every, Math.round(c.yokeRounds * 0.68));
  const steps = Math.max(1, Math.floor(growing / every));
  const counts: number[] = [];
  let n = c.neck;
  for (let r = 0; r < c.yokeRounds; r++) {
    const step = Math.floor(r / every) + 1;
    if (r % every === every - 1 && step <= steps) n = c.neck + Math.round(((c.yoke - c.neck) * step) / steps);
    counts.push(n);
  }
  counts[counts.length - 1] = c.yoke;
  return counts;
};

/** The cast-on and the neck's edge, to the short rows: see Neck. */
const neckAndRib = (c: Counts, neck: Neck, raglan: MarkerAt[]): RoundSpec[] => {
  const castOn = { type: "castOn", count: c.neck, slot: SLOT, check: "neck" } as const;
  const shortRows: RoundSpec = { type: "shortRows", ...shortRowsFor(c.neck), slot: SLOT };
  const markers = { markers: [{ after: 0, place: startOfRound }, ...raglan] };
  if (neck === "plain") {
    return [{ type: "needles", to: "main" }, castOn, { type: "join" }, { type: "rounds", count: c.neckRib, slot: SLOT, ...markers }, shortRows];
  }
  return [
    { ...castOn, fabric: RIB },
    { type: "join" },
    { type: "rounds", count: c.neckRib, slot: SLOT, sequence: ["k", "p"], fabric: RIB, ...markers },
    { type: "needles", to: "main" },
    shortRows,
  ];
};

/** Where the next increases of a yoke of `n` stitches go, to make it `count`: where a body needs them, or evenly. Or, where so few stitches have no room for them, that, in words for whoever's tension it is. */
const increases = (count: number, n: number, shaper?: Shaper): Set<number> => {
  let places: Set<number> | undefined;
  try {
    places = shaper ? new Set(shaper.place(count)) : evenly(count, count - n, 0.25);
  } catch {
    // Said below, in the yoke's own words.
  }
  if (places?.size !== count - n) throw new Error("the yoke needs more increases than its rounds have stitches for at this tension: a finer one will do it");
  return places;
};

/** The yoke of a round or a fitted sweater: the same counts, the increases placed evenly, or where a body needs them. */
const roundYoke = (c: Counts, m: Measurements, tension: Tension, fitted: boolean): RoundSpec[] => {
  const shaper = fitted ? new Shaper({ body: bodyFor(m.chestCm), neck: c.neck, roundsPerCm: tension.roundsPer10cm / 10, shortRows: shortRowsFor(c.neck) }) : undefined;
  // The cast-on and every round of the rib, as the shaper counts the rounds.
  for (let r = 0; r <= c.neckRib; r++) shaper?.knitAt(c.neck, []);
  const rounds: RoundSpec[] = [];
  let n = c.neck;
  let plain = 0;
  const flush = () => {
    if (plain) rounds.push({ type: "rounds", count: plain, slot: SLOT });
    plain = 0;
  };
  for (const count of roundYokeCounts(c)) {
    if (count === n) {
      shaper?.knitAt(count, []);
      plain++;
      continue;
    }
    const places = increases(count, n, shaper);
    shaper?.knitAt(count, [...places]);
    flush();
    rounds.push({ type: "shaping", slot: SLOT, ops: opsFor(count, places), to: count });
    n = count;
  }
  flush();
  return rounds;
};

/**
 * Where a raglan's neck splits, from the middle of the back: half the back, a
 * sleeve, the front, a sleeve, half the back. A third each to the front and
 * the back and a sixth to each sleeve, each panel short of its width at the
 * divide by an even number (it grows two a round) and the back even, to split
 * at its middle. The neck is what the panels add up to, near the size's.
 */
const raglanStart = (c: Counts): { back: number; sleeve: number } => {
  const back = even(sameParity(c.neck / 3, c.half));
  const sleeve = sameParity(Math.max(4, c.neck / 6), c.sleeve);
  return { back: (back - c.half) % 2 === 0 ? back : back + 1, sleeve };
};

const lines = ["right back", "right front", "left front", "left back"].map((side) => `the ${side} raglan line`);

const raglanYoke = (c: Counts, start: { back: number; sleeve: number }): RoundSpec[] => {
  const R = c.yokeRounds;
  const growBody = (c.half - start.back) / 2;
  const growSleeve = (c.sleeve - start.sleeve) / 2;
  if (growBody > 2 * R || growSleeve > 2 * R) {
    throw new Error("the raglan needs more increases than its yoke has rounds for at this tension: a round yoke may do it, or more rounds to 10cm");
  }
  // How many each kind of panel has made by the end of round r, spread evenly over the rounds.
  const upTo = (total: number, r: number) => Math.round((total * (r + 1)) / R);
  /*
   * Each raglan line is a bar two stitches wide, a panel's end stitch either
   * side of its marker, worked plain all the way down; the increases are
   * worked just inside it, one bar of the panel's own each - a second a
   * stitch further in, where a panel grows two at an end in a round. The end
   * a panel begins with, and the end it finishes with.
   */
  const begins = (made: number): ShapingOp[] => Array.from({ length: made }, (): ShapingOp[] => [{ work: "k", times: 1 }, { work: "m1" }]).flat();
  const finishes = (made: number): ShapingOp[] => Array.from({ length: made }, (): ShapingOp[] => [{ work: "m1" }, { work: "k", times: 1 }]).flat();
  const rounds: RoundSpec[] = [];
  let plain = 0;
  let { back, sleeve } = start;
  for (let r = 0; r < R; r++) {
    const b = upTo(growBody, r) - upTo(growBody, r - 1);
    const s = upTo(growSleeve, r) - upTo(growSleeve, r - 1);
    if (b === 0 && s === 0) {
      plain++;
      continue;
    }
    if (plain) rounds.push({ type: "rounds", count: plain, slot: SLOT });
    plain = 0;
    const panel = (width: number, made: number): ShapingOp[] => [...begins(made), { work: "k", times: width - 2 * made }, ...finishes(made)];
    // The back is split at the beginning of the round, so each half of it grows only at its raglan end. The front is as wide as it, all the way down.
    const ops: ShapingOp[] = [
      { work: "k", times: back / 2 - b },
      ...finishes(b),
      ...panel(sleeve, s),
      ...panel(back, b),
      ...panel(sleeve, s),
      ...begins(b),
      { work: "k", times: back / 2 - b },
    ];
    back += 2 * b;
    sleeve += 2 * s;
    rounds.push({ type: "shaping", slot: SLOT, ops, to: 2 * back + 2 * sleeve });
  }
  if (plain) rounds.push({ type: "rounds", count: plain, slot: SLOT });
  if (back !== c.half || sleeve !== c.sleeve) throw new Error(`the raglan came to ${back} and ${sleeve}, not ${c.half} and ${c.sleeve}`);
  return rounds;
};

const divide = (c: Counts, raglan: boolean): RoundSpec => {
  const hold = (name: string, before: number): DivideSegment[] => [
    ...(raglan ? [{ remove: lines[before] }] : []),
    { hold: name, count: c.sleeve, castOn: c.underarm, ...(raglan ? { thenRemove: lines[before + 1] } : {}) },
  ];
  return {
    type: "divide",
    slot: SLOT,
    check: "body",
    segments: [{ work: c.half / 2 }, ...hold("sleeve-right", 0), { work: c.half }, ...hold("sleeve-left", 2), { work: c.half / 2 }],
  };
};

const ribbed = (count: number): RoundSpec[] => [
  { type: "needles", to: "rib" },
  { type: "rounds", count, slot: SLOT, sequence: ["k", "p"], fabric: RIB },
  { type: "bindOff", slot: SLOT, sequence: ["k", "p"], fabric: RIB },
];

/** A sleeve: picked up round its underarm, decreased either side of it to the cuff, ribbed and bound off. */
const sleeve = (c: Counts, held: string): RoundSpec[] => {
  const out: RoundSpec[] = [{ type: "piece", held, before: c.underarm / 2, after: c.underarm / 2, slot: SLOT }];
  // The decreases: none for the first few rounds, then one every so often, evenly, to the cuff's count a little before the cuff.
  const decreases = (c.top - c.cuff) / 2;
  const plain = c.sleeveRounds - c.cuffRib - 2;
  const first = Math.round(2.5 * (c.sleeveRounds / 45));
  const span = Math.max(decreases, plain - first - Math.round(plain * 0.12));
  let count = c.top;
  let run = 0;
  let done = 0;
  for (let r = 0; r < plain; r++) {
    if (r < first || done >= decreases || Math.floor(((r - first + 1) * decreases) / span) <= done) {
      run++;
      continue;
    }
    if (run) out.push({ type: "rounds", count: run, slot: SLOT });
    run = 0;
    done++;
    count -= 2;
    out.push({ type: "shaping", slot: SLOT, ops: [{ work: "k", times: 1 }, { work: "k2tog" }, { work: "k", times: count - 4 }, { work: "ssk" }, { work: "k", times: 1 }], to: count });
  }
  if (run) out.push({ type: "rounds", count: run, slot: SLOT });
  if (count !== c.cuff) throw new Error("a sleeve has too few rounds to come down to its cuff at this tension: more rounds to 10cm will do it");
  return [...out, ...ribbed(c.cuffRib)];
};

export interface Knitted {
  sections: Section[];
  checks: Record<string, number>;
  counts: Counts;
}

/** The knitting of an Earth jumper: see the top. */
export const knit = (finished: Measurements, tension: Tension, construction: Construction, neck: Neck): Knitted => {
  const c = countsFor(finished, tension);
  // No rib: the rounds it had go to the yoke, but for the one that places the markers.
  if (neck === "plain") {
    c.yokeRounds += c.neckRib - 1;
    c.neckRib = 1;
  }
  let rounds: RoundSpec[];
  if (construction === "raglan") {
    const { back, sleeve: arm } = raglanStart(c);
    c.neck = 2 * back + 2 * arm;
    const at = [back / 2, back / 2 + arm, back / 2 + arm + back, back / 2 + 2 * arm + back];
    rounds = [...neckAndRib(c, neck, at.map((after, i) => ({ after, place: lines[i] }))), ...raglanYoke(c, { back, sleeve: arm })];
  } else {
    rounds = [...neckAndRib(c, neck, []), ...roundYoke(c, finished, tension, construction === "fitted")];
  }
  return {
    counts: c,
    checks: { neck: c.neck, body: c.body },
    sections: [
      { label: neck === "plain" ? "Yoke" : "Neck and yoke", piece: "yoke", rounds },
      { label: "Body", piece: "body", rounds: [divide(c, construction === "raglan"), { type: "rounds", count: c.bodyRounds - c.hemRib - 1, slot: SLOT }, ...ribbed(c.hemRib)] },
      { label: "Right sleeve", piece: "sleeve-right", rounds: sleeve(c, "sleeve-right") },
      { label: "Left sleeve", piece: "sleeve-left", rounds: sleeve(c, "sleeve-left") },
    ],
  };
};

/** A size: who it is for, and what it is to measure. `fits` is a child's, by age, said in place of the chest. */
export type EarthSize = Pick<SizeAbout, "id" | "label" | "fits" | "toFitChestCm" | "finished">;

/*
 * Standard body measurements with about ten centimetres of ease at the chest,
 * five at the upper arm, and a neck wide enough to go over a head: the
 * grading the site this comes from took from Hamefarin. The children's, which
 * that site hasn't got, are the samplers' four, from three years to eleven.
 */
const size = (id: string, label: string, toFitChestCm: number, [chestCm, neckCm, yokeDepthCm, bodyLengthCm, upperArmCm, sleeveLengthCm, cuffCm]: number[]): EarthSize => ({
  id,
  label,
  toFitChestCm,
  finished: { chestCm, neckCm, yokeDepthCm, bodyLengthCm, upperArmCm, sleeveLengthCm, cuffCm },
});
export const sizes: EarthSize[] = [
  ...children,
  size("xs", "XS", 76, [86, 44, 19, 35, 29, 43, 19]),
  size("s", "S", 86, [96, 45, 20, 36, 31, 44, 19.5]),
  size("m", "M", 96, [106, 46, 21, 37, 33, 45, 20]),
  size("l", "L", 106, [116, 47, 22, 38, 35.5, 46, 21]),
  size("xl", "XL", 116, [126, 48, 23, 39, 38, 47, 22]),
  size("2xl", "2XL", 126, [136, 49, 24, 40, 41, 47, 23]),
  size("3xl", "3XL", 136, [146, 50, 25, 41, 44, 48, 24]),
  size("4xl", "4XL", 146, [156, 51, 26, 42, 47, 48, 25]),
];

/** Shetland jumper weight, the yarn of Fair Isle: 28 stitches and 32 rounds to 10cm on 3.25mm needles. */
export const tension: Tension = { stitchesPer10cm: 28, roundsPer10cm: 32 };
