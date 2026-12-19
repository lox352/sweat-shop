import type { Stitch } from "../pattern/Stitch";
import type { Held } from "../pattern/rounds";
import { type Segment, type Wait, segmentsOf } from "./segments";

/**
 * Where a knitter is in each piece of a sweater, where they need not knit
 * the pieces in the pattern's order (see segments).
 *
 * A project keeps the last stitch it worked as its progress, and knitted in
 * the pattern's order that says it all: every stitch up to it is worked, and
 * none after. Knitted in any order, each piece keeps a place of its own - the
 * last of its stitches worked - and progress is the place of the piece in
 * hand, the one being knitted. The next stitch is still the one after it, so
 * whatever reads where to knit next reads the piece in hand as it reads the
 * pattern's order.
 *
 * The piece in hand is never finished, unless the whole sweater is: finishing
 * one goes on to the first piece the pattern has that is not, which can
 * always be knitted, as each piece waits only for pieces before it. Nor is a
 * piece knitted further than what it waits for allows, or undone past what
 * another has gone on from.
 *
 * Places in the pattern's own order - each piece before the one in hand
 * finished, each after it not begun - are kept as progress alone, as every
 * project was before its pieces could be knitted in any order. Knitting that
 * stays in that order moves as it always has, from piece to piece as the
 * pattern does, and back.
 */
export interface Places {
  /**
   * The last instruction worked in each segment, by id, in the order the
   * pattern knits them. Where none is, the one before its first: for the
   * first segment, the phantom stitch 0, which counts as worked.
   */
  at: number[];
  /** The segment in hand, by its place among them (as Wait.on): the next instruction to work is the one after `at[hand]`. */
  hand: number;
}

/** What a project keeps of its places: see Project's progress and pieces. */
export interface Saved {
  progress: number;
  pieces?: readonly number[];
}

type Knitting = { stitches: Stitch[]; holds: Held[] };

/** Where a segment is before any of it is worked: see Places.at. */
const unbegun = (segment: Segment): number => Math.max(segment.first - 1, 0);

/** The first segment the pattern has that is not finished: the last, where every one is. */
const firstUnfinished = (segments: Segment[], at: readonly number[]): number => {
  const index = segments.findIndex((segment, i) => at[i] < segment.last);
  return index < 0 ? segments.length - 1 : index;
};

/** The places of knitting in the pattern's order, with `progress` the last instruction worked. */
const inPatternOrder = (segments: Segment[], segmentOf: Uint16Array, progress: number): Places => {
  const hand = progress + 1 < segmentOf.length ? segmentOf[progress + 1] : segments.length - 1;
  return { at: segments.map((segment, i) => (i < hand ? segment.last : i > hand ? unbegun(segment) : progress)), hand };
};

/** Whether each segment has what it waits for, as far as it is worked. */
const met = (segments: Segment[], at: readonly number[]): boolean =>
  segments.every((segment, i) => segment.waits.every((wait) => wait.at > at[i] || at[wait.on] >= wait.through));

/** Whether places are the pattern's own order: each segment before the one in hand finished, each after it not begun. */
export const inOrder = (knitting: Knitting, places: Places): boolean =>
  segmentsOf(knitting).segments.every((segment, i) =>
    i < places.hand ? places.at[i] === segment.last : i > places.hand ? places.at[i] === unbegun(segment) : true,
  );

/**
 * A project's places, read from what it keeps (see savedOf) against its
 * knitting.
 *
 * The piece in hand is where progress says, whatever the pieces kept say:
 * a tab left open on the app as it was before pieces were kept moves
 * progress alone. Pieces that do not fit the knitting - another edition's,
 * or none - are let go, and the knitting is read as in the pattern's order.
 */
export const placesOf = (knitting: Knitting, saved: Saved): Places => {
  const { segments, segmentOf } = segmentsOf(knitting);
  const ordered = inPatternOrder(segments, segmentOf, Math.min(Math.max(saved.progress, 0), segmentOf.length - 1));
  const { pieces } = saved;
  if (!pieces || pieces.length !== segments.length) return ordered;
  const at = pieces.map((place, i) => (i === ordered.hand ? ordered.at[i] : place));
  const fit = segments.every((segment, i) => Number.isSafeInteger(at[i]) && at[i] >= unbegun(segment) && at[i] <= segment.last);
  if (!fit || !met(segments, at)) return ordered;
  // Progress at the very end has the last piece in hand, finished: where others are not, the first of them is.
  return { at, hand: at[ordered.hand] < segments[ordered.hand].last ? ordered.hand : firstUnfinished(segments, at) };
};

/** What a project keeps of its places: progress, the place of the piece in hand, and each piece's only where they are not in the pattern's order. */
export const savedOf = (knitting: Knitting, places: Places): { progress: number; pieces?: number[] } =>
  inOrder(knitting, places) ? { progress: places.at[places.hand] } : { progress: places.at[places.hand], pieces: [...places.at] };

/** Whether an instruction, by id, is worked: its segment's, up to that one's place. In the pattern's order, every one up to progress. */
export const workedBy = (knitting: Knitting, places: Places): ((id: number) => boolean) => {
  const { segmentOf } = segmentsOf(knitting);
  return (id) => id >= 0 && id < segmentOf.length && id <= places.at[segmentOf[id]];
};

/**
 * How far a segment can be knitted now: to its last instruction, or to just
 * before the first that waits for another segment not worked far enough
 * yet - with what it waits for.
 */
export const knittableTo = (knitting: Knitting, places: Places, index: number): { to: number; waiting?: Wait } => {
  const segment = segmentsOf(knitting).segments[index];
  const waiting = segment.waits.find((wait) => wait.at > places.at[index] && places.at[wait.on] < wait.through);
  return waiting ? { to: waiting.at - 1, waiting } : { to: segment.last };
};

/**
 * How far back a segment can be undone: to before its first instruction, or
 * no further back than the last of its instructions another segment has gone
 * on from - with that segment, by its place.
 */
export const undoableTo = (knitting: Knitting, places: Places, index: number): { to: number; holding?: number } => {
  const { segments } = segmentsOf(knitting);
  let to = unbegun(segments[index]);
  let holding: number | undefined;
  segments.forEach((other, i) => {
    for (const wait of other.waits) {
      if (wait.on === index && wait.at <= places.at[i] && wait.through > to) {
        to = wait.through;
        holding = i;
      }
    }
  });
  return holding === undefined ? { to } : { to, holding };
};

/**
 * The places once the piece in hand is worked to `next`, by id, either way:
 * as far as it can be (see knittableTo and undoableTo), and where that
 * finishes it, on to the first piece not finished. In the pattern's order,
 * from piece to piece as the pattern goes.
 */
export const movedTo = (knitting: Knitting, places: Places, next: number): Places => {
  const { segments, segmentOf } = segmentsOf(knitting);
  const { at, hand } = places;
  if (inOrder(knitting, places)) {
    const progress = Math.min(Math.max(next, 0), segmentOf.length - 1);
    return progress === at[hand] ? places : inPatternOrder(segments, segmentOf, progress);
  }
  const to = Math.min(Math.max(next, undoableTo(knitting, places, hand).to), knittableTo(knitting, places, hand).to);
  if (to === at[hand]) return places;
  const moved = at.map((place, i) => (i === hand ? to : place));
  return { at: moved, hand: to < segments[hand].last ? hand : firstUnfinished(segments, moved) };
};

/** The places with another segment in hand, by its place: any not finished, where it is. */
export const switchedTo = (knitting: Knitting, places: Places, index: number): Places => {
  const segment = segmentsOf(knitting).segments[index];
  return segment && index !== places.hand && places.at[index] < segment.last ? { at: places.at, hand: index } : places;
};
