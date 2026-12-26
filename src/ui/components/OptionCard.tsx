import React from "react";

/**
 * One of a few things to choose between, as a card: a size, a yoke, a way up.
 *
 * `coming` is one there is nothing to show of yet - its pattern is still being
 * recalculated for the knitter's tension - which can't be chosen until there
 * is, and turns a ring in its corner until then. The one chosen is never put
 * out of reach.
 */
const OptionCard: React.FC<{
  className: string;
  label: string;
  about: string;
  chosen: boolean;
  coming?: boolean;
  disabled?: boolean;
  onChoose: () => void;
}> = ({ className, label, about, chosen, coming = false, disabled = false, onChoose }) => {
  const held = coming && !chosen;
  return (
    <button
      type="button"
      className={`${className}${chosen ? " is-chosen" : ""}${held ? " is-coming" : ""}`}
      aria-pressed={chosen}
      aria-busy={held || undefined}
      disabled={disabled || held}
      onClick={onChoose}
    >
      <strong>{label}</strong>
      <span className="quiet">{about}</span>
    </button>
  );
};

export default OptionCard;
