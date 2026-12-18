import { type Stitch, isStep } from "../pattern/Stitch";
import { type KindId, kinds } from "../pattern/kinds";
import type { Held } from "../pattern/rounds";

/**
 * The pieces a sweater's knitting falls into, each knitted on its own, and
 * what each has to wait for.
 *
 * The stitches are in the order a pattern knits them - from the top down,
 * the yoke, the body, then each sleeve - but a knitter need not keep to it.
 * Once a sleeve's stitches are on hold, the body and each sleeve are knitted
 * with yarn of their own, and any of them can be taken up and put down again
 * while the others wait. From the bottom up, each sleeve and the body begin
 * with a cast-on of their own, and only the round that joins them to the
 * yoke needs them all.
 *
 * Nothing here knows a sleeve from a body. A segment - what a knitter calls a
 * piece - begins where the needles hold nothing and the next instruction is
 * another piece's than the last: whatever was on the needles is bound off or
 * on hold, and the yarn starts again. So a sweater knitted from the top down
 * falls into the yoke and body, knitted as one, then each sleeve; one knitted
 * from the bottom up into each sleeve, the body and yoke, then each
 * underarm's graft.
 *
 * A segment waits for another where it works into what that one knits: a
 * stitch knitted into one of its stitches, a stitch picked up out of its
 * edge, or stitches it put on hold, taken up again or grafted. So a sleeve
 * knitted from the top down waits for the dividing round, which holds its
 * stitches and casts on its underarm; from the bottom up, the yoke waits at
 * its joining round for each sleeve, finished and on hold. Only ever for a
 * segment the pattern knits before it, which is why the pattern's own order
 * is always one a knitter can keep to.
 */
export interface Segment {
  /** Its first instruction and its last, by id: a segment's follow one another. */
  first: number;
  last: number;
  /** The pattern's pieces it knits, in the order it comes to them: "yoke", "body". */
  pieces: string[];
  /** What it waits for, in the order it comes to them: see Wait. */
  waits: Wait[];
}

/**
 * An instruction that cannot be worked until another segment is worked far
 * enough: as far as `through`, in the segment `on`, by its place among them.
 * Only where it needs more of that segment than the instructions before it
 * do, so a segment waits for each other one at as few places as it can.
 */
export interface Wait {
  at: number;
  on: number;
  through: number;
}

export interface Segments {
  /** In the order the pattern knits them. */
  segments: Segment[];
  /** Which segment each instruction is in, by id: its place among them. */
  segmentOf: Uint16Array;
}

/** What working one stitch of each kind does to the loops on the needles: see loopsOnNeedles. */
const loopsMade = Object.fromEntries(
  Object.entries(kinds).map(([id, { recipe, takes }]) => [id, (recipe.includes("keep") ? 1 : 0) - takes - (recipe.includes("passOver") ? 1 : 0)]),
) as Record<KindId, number>;

/**
 * How many loops are on the needles before each instruction, by id, and in
 * the last place after the last: counted from each kind's recipe alone. A
 * stitch takes the loops it works off the needle, keeps the loop it makes
 * and lifts over the loop it passes over; putting stitches on hold slips one
 * off onto waste yarn - in an edition frozen when one step held a whole run,
 * that run - and taking them up puts them all back. A graft joins two held
 * loops, none of them on the needles. The phantom stitch 0 is never on them.
 */
export const loopsOnNeedles = (stitches: Stitch[]): Int32Array => {
  const loops = new Int32Array(stitches.length + 1);
  let count = 0;
  stitches.forEach((stitch, id) => {
    loops[id] = count;
    if (stitch.id === 0) return;
    if (stitch.type === "hold") count -= stitch.count ?? 1;
    else if (stitch.type === "resume") count += stitch.count ?? 0;
    else if (!isStep(stitch)) count += loopsMade[stitch.type];
  });
  loops[stitches.length] = count;
  return loops;
};

/**
 * Where held stitches are taken up again - by a resume, or by the first of
 * the grafts that join them - the steps that put them on hold, every one of
 * which must be worked first: each part's last, or where no parts are
 * recorded, the step by which they were all held.
 */
const holdsTakenUp = (holds: Held[]): Map<number, number[]> => {
  const steps = new Map<number, number[]>();
  for (const held of holds) {
    if (held.resumedAt === undefined) continue;
    const parts = held.parts?.length ? held.parts.map((part) => part.at) : [held.heldAt];
    steps.set(held.resumedAt, [...(steps.get(held.resumedAt) ?? []), ...parts]);
  }
  return steps;
};

const kept = new WeakMap<Stitch[], Segments>();

/** A sweater's knitting in its segments, kept once a sweater: see Segment. */
export const segmentsOf = (knitted: { stitches: Stitch[]; holds: Held[] }): Segments => {
  const { stitches, holds } = knitted;
  const found = kept.get(stitches);
  if (found) return found;

  const loops = loopsOnNeedles(stitches);
  const segmentOf = new Uint16Array(stitches.length);
  const segments: Segment[] = [];
  let segment: Segment | undefined;
  stitches.forEach((stitch, id) => {
    if (!segment || (loops[id] === 0 && stitch.piece !== stitches[id - 1].piece)) {
      segment = { first: id, last: id, pieces: [stitch.piece], waits: [] };
      segments.push(segment);
    }
    segment.last = id;
    if (segment.pieces[segment.pieces.length - 1] !== stitch.piece) segment.pieces.push(stitch.piece);
    segmentOf[id] = segments.length - 1;
  });

  // What each instruction needs worked before it: the stitches it links to
  // that come before it (the join links the first stitch cast on to the
  // last, which comes after), the edge it picks up out of, and where it
  // takes held stitches up again, the steps that held them.
  const takenUp = holdsTakenUp(holds);
  segments.forEach((segment, index) => {
    const elsewhere = (need: number, id: number) => need < id && segmentOf[need] !== index;
    const furthest = new Map<number, number>();
    for (let id = segment.first; id <= segment.last; id++) {
      const stitch = stitches[id];
      const held = takenUp.get(id);
      // Nearly every instruction needs only its own segment: those pass at once.
      if (!held && !stitch.links.some((need) => elsewhere(need, id)) && !(stitch.from !== undefined && elsewhere(stitch.from, id))) continue;
      const needs = [...stitch.links, ...(stitch.from === undefined ? [] : [stitch.from]), ...(held ?? [])].filter((need) => elsewhere(need, id));
      // The furthest first, so an instruction waits for each segment once.
      for (const need of needs.sort((a, b) => b - a)) {
        const on = segmentOf[need];
        if (need <= (furthest.get(on) ?? -1)) continue;
        furthest.set(on, need);
        segment.waits.push({ at: id, on, through: need });
      }
    }
  });

  const read = { segments, segmentOf };
  kept.set(stitches, read);
  return read;
};
