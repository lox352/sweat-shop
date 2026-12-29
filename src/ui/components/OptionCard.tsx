import React from "react";

/**
 * One of a few things to choose between, as a card: a size, a yoke, a way up.
 *
 * `coming` is one there is nothing to show of yet - its pattern is still being
 * recalculated for the knitter's tension - which can't be chosen until there
 * is, and turns a ring in its corner until then. It is not disabled, which
 * would take the keyboard from the one just pressed. `cannot` says in a few words
 * why one can't be made at all as things are chosen now - a size too small for
 * the knitter's tension - in place of what is said about it. The one chosen is
 * never put out of reach.
 */
const OptionCard: React.FC<{
  className: string;
  label: string;
  about: string;
  chosen: boolean;
  coming?: boolean;
  cannot?: string;
  disabled?: boolean;
  onChoose: () => void;
}> = ({ className, label, about, chosen, coming = false, cannot, disabled = false, onChoose }) => {
  const held = coming && !chosen;
  return (
    <button
      type="button"
      className={`${className}${chosen ? " is-chosen" : ""}${held ? " is-coming" : ""}${cannot ? " is-out" : ""}`}
      aria-pressed={chosen}
      aria-busy={held || undefined}
      aria-disabled={held || undefined}
      disabled={disabled || (!!cannot && !chosen)}
      onClick={held ? undefined : onChoose}
    >
      <strong>{label}</strong>
      <span className="quiet">{cannot ?? about}</span>
    </button>
  );
};

export default OptionCard;
