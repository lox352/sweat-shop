import React, { useEffect, useRef } from "react";
import type { PieceOffered } from "../../reading/pieces";
import "./PiecesSheet.css";

/** Names in a list, as a sentence has them: a, b and c. */
const listed = (names: readonly string[]): string => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/** How a piece stands, in a line: finished, its round, or not begun - and what it waits for, where it can't be knitted now. */
const standing = (piece: PieceOffered, pieces: readonly PieceOffered[]): string => {
  const where = piece.finished ? "Finished" : piece.round ? `Round ${piece.round.row} of ${piece.round.of}` : piece.begun ? "Begun" : "Not begun";
  const on = (piece.waitingOn ?? []).flatMap((index) => (pieces[index] ? [`the ${pieces[index].name.toLowerCase()}`] : []));
  return on.length ? `${where} · waits for ${listed(on)}` : where;
};

/** How much of a piece is worked, from 0 to 1, by its instructions. */
const share = (piece: PieceOffered): number =>
  piece.finished ? 1 : piece.begun ? Math.min(1, Math.max(0, (piece.at - piece.first + 1) / (piece.last - piece.first + 1))) : 0;

/**
 * The pieces of a sweater that can be knitted in any order (see
 * reading/places), over the lower part of the chart: each piece, how far it
 * has got, and the way to knit it - the one in hand is on your needles. A
 * piece that can't be knitted yet says what it waits for. Opened from the
 * piece's name in the panel, for a knitter who wants to; one who keeps to
 * the pattern's order never needs it.
 */
const PiecesSheet: React.FC<{
  pieces: readonly PieceOffered[];
  /** The piece in hand, by its place among them. */
  hand: number;
  /** Take a piece in hand, by its place among them, where it is. */
  onKnit: (index: number) => void;
  onClose: () => void;
}> = ({ pieces, hand, onKnit, onClose }) => {
  const sheet = useRef<HTMLElement>(null);
  // The sheet itself, not its first button, is what was opened.
  useEffect(() => sheet.current?.focus(), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className="pieces-scrim" onClick={onClose} aria-hidden="true" />
      <section ref={sheet} className="pieces-sheet" role="dialog" aria-modal="true" aria-label="Pieces" tabIndex={-1}>
        <div className="key-sheet-head">
          <strong>Pieces</strong>
          <button type="button" className="key-sheet-close" aria-label="Close the pieces" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="key-sheet-body">
          <p className="pieces-lead">Knit them in any order. Each piece keeps its own place.</p>
          <ul className="pieces-list">
            {pieces.map((piece) => (
              <li key={piece.index} className={piece.index === hand ? "pieces-piece is-in-hand" : "pieces-piece"}>
                <div className="pieces-piece-text">
                  <strong>{piece.name}</strong>
                  <span className="quiet">{standing(piece, pieces)}</span>
                  <span className="pieces-bar" aria-hidden="true">
                    <span style={{ width: `${Math.round(share(piece) * 100)}%` }} />
                  </span>
                </div>
                {piece.index === hand ? (
                  <span className="pieces-in-hand">On your needles</span>
                ) : piece.ready ? (
                  <button type="button" className="btn btn-secondary pieces-knit" onClick={() => onKnit(piece.index)} aria-label={`${piece.begun ? "Knit" : "Begin"} the ${piece.name.toLowerCase()}`}>
                    {piece.begun ? "Knit this" : "Begin it"}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="pieces-foot quiet">When a piece is finished, the next one in the pattern's order comes up.</p>
        </div>
      </section>
    </>
  );
};

export default PiecesSheet;
