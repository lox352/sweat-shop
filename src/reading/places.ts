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

/** Whether two keep the same places. */
export const sameSaved = (a: Saved, b: Saved): boolean =>
  a.progress === b.progress && (a.pieces ?? []).length === (b.pieces ?? []).length && (a.pieces ?? []).every((place, i) => place === b.pieces?.[i]);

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
  return workedTo(knitting, places, hand, next) ?? places;
};

/**
 * The places once one segment alone, by its place, is worked to `next`,
 * either way, as far as it can be, and in hand - or where that finishes it,
 * the first not finished. Undefined where it can't be worked at all.
 */
const workedTo = (knitting: Knitting, places: Places, index: number, next: number): Places | undefined => {
  const { segments } = segmentsOf(knitting);
  const to = Math.min(Math.max(next, undoableTo(knitting, places, index).to), knittableTo(knitting, places, index).to);
  if (to === places.at[index]) return undefined;
  const moved = places.at.map((place, i) => (i === index ? to : place));
  return { at: moved, hand: to < segments[index].last ? index : firstUnfinished(segments, moved) };
};

/** A move of the knitting, a piece worked either way: the places before it, and after (see movedTo). Its piece is the one in hand before it. */
export interface Move {
  before: Places;
  after: Places;
}

/**
 * The places once the last move of the piece in hand is undone, and that
 * move - or undefined, where it has none that can be.
 *
 * Each piece's moves are its own: Undo never undoes another piece's, and
 * taking another piece in hand is no move - taking the first back is how
 * that is undone (see switchedTo). A move that finished a piece and went on
 * to the one in hand is both's: undone, the piece it finished is back in
 * hand, where it was. With nothing moved since, a move is undone exactly -
 * in the pattern's order, from piece to piece as the pattern goes. With
 * other pieces moved since, only its own piece goes back, as far as those
 * allow (see knittableTo and undoableTo).
 */
export const undone = (knitting: Knitting, places: Places, moves: readonly Move[]): { places: Places; move: Move } | undefined => {
  for (let i = moves.length - 1; i >= 0; i--) {
    const move = moves[i];
    const piece = move.before.hand;
    if (piece !== places.hand && move.after.hand !== places.hand) continue;
    if (move.after.at.every((place, j) => place === places.at[j])) return { places: move.before, move };
    const back = workedTo(knitting, places, piece, move.before.at[piece]);
    return back && { places: back, move };
  }
  return undefined;
};

/** How a piece stands, for a knitter choosing which to knit: see piecesAt. */
export interface PieceAt {
  /** Its last instruction worked, as Places.at; and its first and last. */
  at: number;
  first: number;
  last: number;
  begun: boolean;
  finished: boolean;
  /** Whether its next instruction can be worked now. */
  ready: boolean;
  /** Where it can't be, what it waits for: see knittableTo. */
  waiting?: Wait;
  /** And every segment, by its place, that the instruction it waits at waits for and isn't worked far enough yet - in the order the pattern knits them. */
  waitingOn?: readonly number[];
}

/** How each segment stands at these places, in the order the pattern knits them. */
export const piecesAt = (knitting: Knitting, places: Places): PieceAt[] =>
  segmentsOf(knitting).segments.map((segment, i) => {
    const at = places.at[i];
    const finished = at >= segment.last;
    const { to, waiting } = knittableTo(knitting, places, i);
    const ready = !finished && to > at;
    if (!waiting || ready || finished) return { at, first: segment.first, last: segment.last, begun: at !== unbegun(segment), finished, ready };
    const on = segment.waits.filter((wait) => wait.at === waiting.at && places.at[wait.on] < wait.through).map((wait) => wait.on);
    const waitingOn = [...new Set(on)].sort((a, b) => a - b);
    return { at, first: segment.first, last: segment.last, begun: at !== unbegun(segment), finished, ready, waiting, waitingOn };
  });

/** The places with another segment in hand, by its place: any not finished, where it is. */
export const switchedTo = (knitting: Knitting, places: Places, index: number): Places => {
  const segment = segmentsOf(knitting).segments[index];
  return segment && index !== places.hand && places.at[index] < segment.last ? { at: places.at, hand: index } : places;
};

/**
 * The places on other knitting, the same as this one's at every instruction
 * worked and where it is - an update to the pattern, taken from where the
 * knitter is (see library/editions/difference): each piece begun where it
 * was, each not begun not begun in the other, wherever that has it, and the
 * same piece in hand, unless that is finished in it. Undefined where they
 * can't be: the other is not knitted in the same pieces, in the same order,
 * or a piece of it would wait for more than is worked of another.
 */
export const carriedTo = (from: Knitting, to: Knitting, places: Places): Places | undefined => {
  const was = segmentsOf(from).segments;
  const now = segmentsOf(to).segments;
  if (now.length !== was.length || now.some((segment, i) => segment.pieces.join() !== was[i].pieces.join())) return undefined;
  const begun = was.map((segment, i) => places.at[i] !== unbegun(segment));
  const at = was.map((_, i) => (begun[i] ? places.at[i] : unbegun(now[i])));
  // A piece begun begins where it did, and has its place in it.
  if (now.some((segment, i) => begun[i] && (segment.first !== was[i].first || at[i] > segment.last)) || !met(now, at)) return undefined;
  return { at, hand: at[places.hand] < now[places.hand].last ? places.hand : firstUnfinished(now, at) };
};

/** Runs of instructions, by id: the first and the last of each, in order. */
export type Runs = readonly (readonly [number, number])[];

/**
 * What is worked, as whatever shows the knitting reads it - the chart, the
 * sweater in three dimensions, the counts - and the piece in hand, where the
 * next instruction is. In the pattern's order, every instruction up to
 * progress is worked; knitted in any order, each piece's up to its place.
 */
export interface SoFar {
  /** The project's progress: the last instruction worked of the piece in hand, by id. The next to work is the one after it. */
  progress: number;
  /**
   * The piece in hand, by id: its first instruction and its last. Of it,
   * those from its first to progress are worked. For knitting with no pieces
   * to tell apart (see upTo), the whole of it.
   */
  from: number;
  to: number;
  /**
   * Where the pieces are not knitted in the pattern's order, the runs of
   * instructions worked, by id: the first and the last of each, in order.
   * Where they are, none: every instruction up to progress is worked.
   */
  runs?: Runs;
  /** The same for any two that say the same, to tell whether anything has changed. */
  key: string;
}

const keyOf = (progress: number, from: number, to: number, runs?: Runs): string =>
  `${progress}/${from}-${to}${runs ? `/${runs.map(([first, last]) => `${first}-${last}`).join(",")}` : ""}`;

/** Every instruction up to `progress` worked, as in the pattern's order: for knitting that is no project's, or a project's shown finished or not begun. */
export const upTo = (progress: number): SoFar => ({ progress, from: 0, to: Infinity, key: keyOf(progress, 0, Infinity) });

/** What is worked at these places: see SoFar. */
export const soFarOf = (knitting: Knitting, places: Places): SoFar => {
  const { segments } = segmentsOf(knitting);
  const progress = places.at[places.hand];
  const { first: from, last: to } = segments[places.hand];
  if (inOrder(knitting, places)) return { progress, from, to, key: keyOf(progress, from, to) };
  const runs: [number, number][] = [];
  segments.forEach((segment, i) => {
    // None of it worked: the first segment never, as it begins with the phantom stitch.
    if (places.at[i] < segment.first) return;
    const previous = runs[runs.length - 1];
    if (previous && previous[1] === segment.first - 1) previous[1] = places.at[i];
    else runs.push([segment.first, places.at[i]]);
  });
  return { progress, from, to, runs, key: keyOf(progress, from, to, runs) };
};

/** Whether an instruction, by id, is worked: see SoFar. */
export const isWorked = (soFar: SoFar, id: number): boolean => {
  if (!soFar.runs) return id >= 0 && id <= soFar.progress;
  for (const [first, last] of soFar.runs) if (id >= first && id <= last) return true;
  return false;
};

/** The instructions worked, in runs: see Runs. */
export const workedRuns = (soFar: SoFar): Runs => soFar.runs ?? (soFar.progress >= 0 ? [[0, soFar.progress]] : []);

/** The last instruction worked, of any piece: in the pattern's order, progress; in any other, the piece in hand need not be the furthest on. */
export const lastWorked = (soFar: SoFar): number => soFar.runs?.at(-1)?.[1] ?? soFar.progress;

/** The instructions not worked, up to and including `last`, in runs: see Runs. */
export const unworkedRuns = (soFar: SoFar, last: number): Runs => {
  const left: [number, number][] = [];
  let next = 1;
  for (const [first, end] of workedRuns(soFar)) {
    if (first > next) left.push([next, Math.min(first - 1, last)]);
    next = Math.max(next, end + 1);
    if (next > last) break;
  }
  if (next <= last) left.push([next, last]);
  return left;
};

/** The instructions worked in one and not the other, by id, in runs: the first and the last of each, in order. What a change of places changes. */
export const changedBetween = (a: SoFar, b: SoFar): [number, number][] => {
  // Where any run of either begins or ends: between one and the next, each is worked throughout, or not at all.
  const edges = [...new Set([...workedRuns(a), ...workedRuns(b)].flatMap(([first, last]) => [first, last + 1]))].sort((x, y) => x - y);
  const changed: [number, number][] = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    if (isWorked(a, edges[i]) === isWorked(b, edges[i])) continue;
    const previous = changed[changed.length - 1];
    if (previous && previous[1] === edges[i] - 1) previous[1] = edges[i + 1] - 1;
    else changed.push([edges[i], edges[i + 1] - 1]);
  }
  return changed;
};

/**
 * A change of progress as the knitting-time log keeps it: knitted from one
 * instruction to another - or undone, back - in a piece, or `between` pieces,
 * where nothing is knitted but the piece in hand is another.
 */
export interface Change {
  from: number;
  to: number;
  between?: true;
}

/**
 * The changes of progress a move from one place to another makes, in order,
 * for the knitting-time log. In the pattern's order, the one: progress goes
 * on from piece to piece as the pattern does. Otherwise a move knits, or
 * undoes, one piece at most - and the piece in hand may be another, before
 * it or after: going back to the one it undoes, or on from the one it
 * finishes.
 */
export const changesBetween = (knitting: Knitting, before: Places, after: Places): Change[] => {
  const from = before.at[before.hand];
  const to = after.at[after.hand];
  if (inOrder(knitting, before) && inOrder(knitting, after)) return from === to ? [] : [{ from, to }];
  const moved = before.at.flatMap((place, i) => (place === after.at[i] ? [] : [i]));
  // More than one piece moved at once, which no move does: no knitting to time, only where it got to.
  if (moved.length > 1) return from === to ? [] : [{ from, to, between: true }];
  const changes: Change[] = [];
  const [start, end] = moved.length === 1 ? [before.at[moved[0]], after.at[moved[0]]] : [from, from];
  if (from !== start) changes.push({ from, to: start, between: true });
  if (start !== end) changes.push({ from: start, to: end });
  if (end !== to) changes.push({ from: end, to, between: true });
  return changes;
};
