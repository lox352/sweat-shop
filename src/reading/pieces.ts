import type { Piece } from "../pattern/design";
import type { Stitch } from "../pattern/Stitch";
import type { Held } from "../pattern/rounds";
import { pieceName } from "./holds";
import { type Move, type PieceAt, type Places, inOrder, piecesAt } from "./places";
import type { RoundIndex } from "./progress";
import { segmentsOf } from "./segments";

/**
 * The pieces of a sweater as a knitter choosing which to knit is offered
 * them (see reading/places): each by the name the panel gives it, how far
 * it has got, and what it waits for, if it can't be knitted now. Read from
 * the knitting alone, whatever the pattern: a piece is a segment, named for
 * the piece its next round is of.
 */
export interface PieceOffered extends PieceAt {
  /** Its place among the segments, as Places.hand. */
  index: number;
  /** What the knitter calls it, as the panel does: see piecesOffered. */
  name: string;
  /** Where it is begun and not finished, the round its next stitch is in, counted as the panel counts it: row `row` of `of`. */
  round?: { row: number; of: number };
}

type Knitting = { stitches: Stitch[]; holds: Held[] };

/** The round of the first instruction from `from` on that is in one, within first..last; or failing that, of the last before it. */
const roundNear = (index: RoundIndex, from: number, first: number, last: number): number | undefined => {
  for (let id = Math.max(from, first); id <= last; id++) {
    const round = index.roundOf.get(id);
    if (round !== undefined) return round;
  }
  for (let id = Math.min(from, last); id >= first; id--) {
    const round = index.roundOf.get(id);
    if (round !== undefined) return round;
  }
  return undefined;
};

/** The piece a round is of, as the panel names it: see RoundIndex.pieces. */
const spanOf = (index: RoundIndex, round: number | undefined) =>
  round === undefined ? undefined : index.pieces.find((span) => round >= span.first && round <= span.last);

/**
 * Each segment as a knitter is offered it, in the order the pattern knits
 * them. Named for the piece its next round is of - the round it will go on
 * with, the last it had where it is finished - so the body a yoke went on
 * into is the body; and a segment of steps alone, as grafting an underarm
 * is, for what it closes.
 */
export const piecesOffered = (knitting: Knitting, places: Places, index: RoundIndex, pieces: readonly Piece[] = []): PieceOffered[] => {
  const { segments } = segmentsOf(knitting);
  return piecesAt(knitting, places).map((piece, i) => {
    const round = roundNear(index, piece.at + 1, piece.first, piece.last);
    const span = spanOf(index, round);
    const name = span?.label ?? pieceName(knitting.stitches[piece.first]?.holder ?? segments[i].pieces[0] ?? "", pieces);
    const going = piece.begun && !piece.finished && round !== undefined && span !== undefined;
    return { ...piece, index: i, name, ...(going ? { round: { row: index.rows[round - 1] ?? round, of: span.lastRow } } : {}) };
  });
};

/**
 * The piece a view of the chart is of, by its place among them (see
 * reading/views): the one the knitting is in as it comes to the view.
 * Undefined for a view the knitting never comes to.
 */
export const pieceOfView = (knitting: Knitting, view: { begins: number }): number | undefined => segmentsOf(knitting).segmentOf[view.begins];

/**
 * What the piece in hand waits for, where it can't go on: the piece, and
 * how far that has to be knitted - to the end of a round of it, counted as
 * the panel counts it, or `finished`, where that is its last. Undefined
 * where the piece in hand can go on, or is finished.
 */
export const waitingFor = (
  offered: readonly PieceOffered[],
  hand: number,
  index: RoundIndex,
): { piece: PieceOffered; to: { row: number; of: number } | "finished" } | undefined => {
  const waiting = offered[hand]?.waiting;
  const piece = waiting && offered[waiting.on];
  if (!waiting || !piece) return undefined;
  const round = roundNear(index, waiting.through, piece.first, waiting.through);
  const last = roundNear(index, piece.last, piece.first, piece.last);
  const span = spanOf(index, round);
  // To the end of its last round, or of none of its rounds at all: knitted to its end.
  if (round === undefined || round === last || !span) return { piece, to: "finished" };
  return { piece, to: { row: index.rows[round - 1] ?? round, of: span.lastRow } };
};

/**
 * A moment to say that the pieces can be knitted in any order, to a knitter
 * who may not know it - each with the piece in hand, and the others that can
 * be knitted now:
 *
 * - `start`: nothing knitted yet, the first piece the pattern has in hand,
 *   and another could be begun first.
 * - `opened`: in the pattern's order, the piece in hand knitted far enough
 *   for others to be begun, which couldn't be before - said through its
 *   next round, as the knitter goes on from there.
 * - `finished`: the last move finished a piece, and went on to the next the
 *   pattern has, which is in hand: said until anything else moves.
 */
export type Moment =
  | { kind: "start" | "opened"; hand: PieceOffered; others: PieceOffered[] }
  | { kind: "finished"; finished: PieceOffered; hand: PieceOffered; others: PieceOffered[] };

/** The moment the knitting is at, if any: see Moment. `last` is the last move made, still to undo. */
export const momentOf = (knitting: Knitting, places: Places, offered: readonly PieceOffered[], index: RoundIndex, last?: Move): Moment | undefined => {
  const hand = offered[places.hand];
  if (!hand || offered.every((piece) => piece.finished)) return undefined;
  const others = offered.filter((piece) => piece.index !== places.hand && piece.ready);
  // Nothing moved since a move that finished a piece and went on to this one.
  const since = last && last.after.hand === places.hand && last.after.at.every((at, i) => at === places.at[i]) ? offered[last.before.hand] : undefined;
  if (since && since.index !== places.hand && since.finished) return { kind: "finished", finished: since, hand, others };
  // Said to a knitter keeping to the pattern's order: one who isn't knows.
  if (!others.length || !inOrder(knitting, places)) return undefined;
  if (offered.every((piece) => !piece.begun)) return { kind: "start", hand, others };
  // Whether a piece can be knitted is a matter of its next instruction's waits: those on the piece in hand, the last of it they wait for.
  const { segments, segmentOf } = segmentsOf(knitting);
  const opening = others.flatMap((piece) => segments[piece.index].waits.filter((wait) => wait.at === piece.at + 1 && wait.on === places.hand).map((wait) => wait.through));
  if (!opening.length) return undefined;
  const through = Math.max(...opening);
  // The first round of the piece in hand that is all after it.
  const after = index.rounds.findIndex((round) => round[0] > through && segmentOf[round[0]] === places.hand) + 1;
  return after > 0 && roundNear(index, places.at[places.hand] + 1, hand.first, hand.last) === after ? { kind: "opened", hand, others } : undefined;
};
