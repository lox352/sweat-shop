import type { Moment, PieceOffered } from "../../reading/pieces";
import type { PanelNote } from "./KnittingPanel";

/** Names in a list, as a sentence has them: a, b and c - or a, b or c. */
export const listed = (names: readonly string[], or = false): string =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} ${or ? "or" : "and"} ${names.at(-1)}`;

const the = (piece: PieceOffered) => `the ${piece.name.toLowerCase()}`;

/** How a piece stands, in a line: finished, its round, or not begun - and what it waits for, where it can't be knitted now. */
export const standing = (piece: PieceOffered, pieces: readonly PieceOffered[]): string => {
  const where = piece.finished ? "Finished" : piece.round ? `Round ${piece.round.row} of ${piece.round.of}` : piece.begun ? "Begun" : "Not begun";
  const on = (piece.waitingOn ?? []).flatMap((index) => (pieces[index] ? [the(pieces[index])] : []));
  return on.length ? `${where} · waits for ${listed(on)}` : where;
};

const capital = (words: string) => words.charAt(0).toUpperCase() + words.slice(1);

/**
 * A moment the pieces can be knitted in any order (see reading/pieces'
 * momentOf), in the panel's words: what it is, and the way to another piece
 * - the one there is, by name, or the pieces, where there are more. Put in
 * terms of the pieces alone, as the knitting names them, whatever the
 * pattern.
 */
export const pieceNote = (
  moment: Moment,
  { onKnit, onChoose, onDismiss }: { onKnit: (index: number) => void; onChoose: () => void; onDismiss: () => void },
): PanelNote => {
  const { hand, others } = moment;
  const [only] = others;
  const choose = { label: "Choose a piece", onClick: onChoose };
  // Instead of the piece in hand: the one other, first.
  const first = others.length === 1 ? { label: `${only.name} first`, onClick: () => onKnit(only.index) } : others.length ? choose : undefined;
  switch (moment.kind) {
    case "start":
      return {
        kind: "pieces",
        heading: "Begin with any piece",
        text: `The pattern begins with ${the(hand)}. ${capital(listed(others.map(the), true))} can come first instead: each piece keeps its own place.`,
        ...(first ? { action: first } : {}),
        onDismiss,
      };
    case "opened":
      return {
        kind: "pieces",
        heading: "The pieces, in any order",
        text: `${capital(listed(others.map(the)))} can be begun now too. Carry on with ${the(hand)}, as the pattern goes, or begin ${others.length === 1 ? "it" : "another"} whenever you like: each piece keeps its own place.`,
        action: others.length === 1 ? { label: `Begin ${the(only)}`, onClick: () => onKnit(only.index) } : choose,
        onDismiss,
      };
    case "finished":
      return {
        kind: "finished",
        heading: `${capital(the(moment.finished))} is finished`,
        text: `${capital(the(hand))} is next, as the pattern goes${hand.begun ? ", where you left it" : ""}.`,
        ...(first ? { action: first } : {}),
        onDismiss,
      };
  }
};
