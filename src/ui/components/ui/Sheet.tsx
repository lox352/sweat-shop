import React, { useEffect, useRef } from "react";
import "./Sheet.css";

/**
 * A card that comes up from the foot, over what is under a stage, with its
 * own way out at its top right: for something looked into without leaving
 * the page - a trim, the wools of a colourway - while the jumper on the
 * stage stays where it is and shows what is being changed.
 *
 * It is put where a StageLayout has room for one (its `sheet`), and covers
 * as much of that as it needs: all of it where it is `full`. What is behind
 * it is dimmed, and a tap there, or Escape, closes it. Nothing is added to
 * the browser's history: it opens and closes at once.
 */
const Sheet: React.FC<{
  /** What it is, at its top; and over that, in small, what it is of. */
  title: string;
  eyebrow?: React.ReactNode;
  /** As tall as the room it has, rather than as tall as what is in it. */
  full?: boolean;
  /** With no top of its own: what is in it says what it is, and has the way out. Its title is still its name for a screen reader. */
  bare?: boolean;
  className?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, eyebrow, full, bare, className, onClose, children }) => {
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
      <div className="sheet-scrim" onClick={onClose} aria-hidden="true" />
      <section ref={sheet} className={["sheet", full ? "is-full" : "", className ?? ""].filter(Boolean).join(" ")} role="dialog" aria-label={title} tabIndex={-1}>
        {!bare && (
          <header className="sheet-head">
            <div className="sheet-head-text">
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              <strong>{title}</strong>
            </div>
            <button type="button" className="sheet-close" aria-label="Close" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </header>
        )}
        {children}
      </section>
    </>
  );
};

export default Sheet;
