import React, { useEffect, useRef } from "react";

/** How long a button is held before it goes on by itself, and how often it does then, in milliseconds. */
const [held, every] = [380, 70];

const arrows = {
  left: "M9 3L4 8l5 5",
  right: "M7 3l5 5-5 5",
  up: "M3 10l5-5 5 5",
  down: "M3 6l5 5 5-5",
  // Round to the one side, and to the other.
  against: "M4.2 5.2A5 5 0 1 1 3 8.6M4.4 1.9v3.5h3.5",
  clockwise: "M11.8 5.2A5 5 0 1 0 13 8.6M11.6 1.9v3.5H8.1",
} as const;

/** One of its buttons: where its arrow points, what it does, and whether there is any further to go. */
interface Way {
  arrow: keyof typeof arrows;
  label: string;
  end?: boolean;
}

/**
 * One way of turning something, by steps: what it is and where it has got
 * to, between a button for each way, whose arrow is the way it moves what is
 * turned. A button held goes on by itself. One that can go no further says so,
 * and does nothing, but keeps the keyboard where it is.
 */
const Dial: React.FC<{
  label: string;
  value: string;
  less: Way;
  more: Way;
  /** Told which way, a step at a time. */
  onStep: (by: 1 | -1) => void;
  /** Told as a button is pressed, and let go. */
  onHold?: (held: boolean) => void;
}> = ({ label, value, less, more, onStep, onHold }) => {
  const stepping = useRef<(by: 1 | -1) => unknown>(onStep);
  stepping.current = (by) => (by > 0 ? more : less).end || onStep(by);
  const timer = useRef<number>();
  /** Whether a button is down, and whether it has gone on by itself since it was: letting it go is then no tap. */
  const down = useRef(false);
  const wentOn = useRef(false);
  const holding = useRef(onHold);
  holding.current = onHold;
  const stop = () => {
    window.clearTimeout(timer.current);
    if (!down.current) return;
    down.current = false;
    holding.current?.(false);
  };
  useEffect(() => stop, []);
  const hold = (by: 1 | -1) => {
    const again = () => {
      wentOn.current = true;
      stepping.current(by);
      timer.current = window.setTimeout(again, every);
    };
    stop();
    wentOn.current = false;
    down.current = true;
    holding.current?.(true);
    timer.current = window.setTimeout(again, held);
  };
  /** By a finger or a mouse, or not: a key's click, or a screen reader's, has no count. */
  const tapped = (by: 1 | -1, { detail }: React.MouseEvent) => {
    if (!wentOn.current || detail === 0) stepping.current(by);
    wentOn.current = false;
  };
  const button = (by: 1 | -1, { arrow, label: way, end }: Way) => (
    <button type="button" className="dial-step" aria-disabled={end || undefined} aria-label={way} title={way} onPointerDown={(event) => (event.button ? undefined : hold(by))} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(event) => event.preventDefault()} onClick={(event) => tapped(by, event)}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={arrows[arrow]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
  return (
    <div className="dial" role="group" aria-label={label}>
      {button(-1, less)}
      <span className="dial-reading">
        <span className="dial-label" aria-hidden="true">
          {label}
        </span>
        <output>{value}</output>
      </span>
      {button(1, more)}
    </div>
  );
};

export default Dial;
