import type { Piece } from "../pattern/design";
import type { Stitch } from "../pattern/Stitch";
import type { Held } from "../pattern/rounds";
import { pieceName } from "./holds";
import { type PieceAt, type Places, piecesAt } from "./places";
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
