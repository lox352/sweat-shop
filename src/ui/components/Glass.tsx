import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { SlotId } from "../../pattern/design";
import { inkOn, type Palette, yarnFor } from "../../reading/palette";
import type { Look } from "../model/look";
import { stray } from "./useTaps";
import "./Glass.css";

/** How big the glass is, and how much of the stage is seen in it, in pixels: four times as large. */
const across = 132;
const seen = across / 4;
/** How far over a fingertip it is held, so as not to be under it. A mouse covers nothing. */
const over = 48;

/**
 * A glass to pick a wool with, stitch by stitch: it lies at the foot of the
 * stage, and is dragged over the jumper by whoever wants a closer look, the
 * stitches in it drawn four times as large and the wool in the middle of it
 * named. Let go, that wool is picked, and the glass is back where it lay.
 *
 * Dragging anywhere else turns the jumper, so there is no telling the two
 * apart to be learnt; and what it is for is seen, not told. One only tapped
 * says what to do with it.
 */
const Glass: React.FC<{ look: Look; palette: Palette; onPick: (slot: SlotId) => void }> = ({ look, palette, onPick }) => {
  const lens = useRef<HTMLCanvasElement>(null);
  const down = useRef<{ x: number; y: number }>();
  /** The place on the stage it is over, once it is dragged; and the yarn there. */
  const [at, setAt] = useState<{ x: number; y: number; slot?: SlotId; right: number }>();
  const [telling, setTelling] = useState(false);

  useLayoutEffect(() => {
    if (at && lens.current) look.closeUp(lens.current, at.x, at.y, seen);
  }, [at, look]);

  const put = useCallback(() => {
    down.current = undefined;
    setAt(undefined);
  }, []);
  const yarn = at?.slot === undefined ? undefined : yarnFor(palette, at.slot);
  const dots = across * Math.min(window.devicePixelRatio || 1, 2);

  return (
    <div className="glass-over">
      <button
        type="button"
        className={at ? "glass is-up" : "glass"}
        aria-label="A closer look: drag onto the jumper"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          down.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={(event) => {
          if (!down.current || !event.isPrimary) return;
          if (!at && Math.hypot(event.clientX - down.current.x, event.clientY - down.current.y) < stray) return;
          const stage = event.currentTarget.parentElement!.getBoundingClientRect();
          const within = (value: number, size: number) => Math.min(size - 1, Math.max(0, value));
          const x = within(event.clientX - stage.left, stage.width);
          const y = within(event.clientY - stage.top - (event.pointerType === "mouse" ? 0 : over), stage.height);
          setTelling(false);
          setAt({ x, y, slot: look.yarnAt(x, y), right: stage.width });
        }}
        onPointerUp={() => {
          if (at?.slot !== undefined) onPick(at.slot);
          else if (!at && down.current) setTelling(true);
          put();
        }}
        onPointerCancel={put}
        onBlur={() => setTelling(false)}
      >
        <svg width="28" height="28" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="9.5" cy="9.5" r="6" />
          <path d="M14 14l5 5" />
        </svg>
      </button>
      <p className="glass-tip" role="status">
        {telling && "Drag me onto the jumper"}
      </p>
      {at && (
        <>
          <canvas ref={lens} className="glass-lens" width={dots} height={dots} style={{ left: at.x, top: at.y, width: across, height: across }} aria-hidden="true" />
          <span className="glass-aim" style={{ left: at.x, top: at.y }} aria-hidden="true" />
          <span
            className="glass-name"
            style={{
              left: Math.min(at.right - 70, Math.max(70, at.x)),
              top: Math.max(across / 2 - 6, at.y),
              ...(yarn && { background: yarn.hex, color: inkOn(yarn.hex) }),
            }}
          >
            {yarn?.name ?? "No wool here"}
          </span>
        </>
      )}
    </div>
  );
};

export default Glass;
