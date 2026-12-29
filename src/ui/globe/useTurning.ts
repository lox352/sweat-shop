import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { type Globe, type GlobeKind, kinds } from "../../globe/kinds";

/**
 * A globe in hand, an Earth or a sky. It changes with every movement of a finger, and what is
 * drawn of it then - the globe, the jumper on the stage - is drawn from here;
 * the page it is part of is not, and is told once it has come to rest.
 */
export interface Turning<G extends Globe = Globe> {
  /** Where it is now. */
  now: () => G;
  /** And as it was last drawn: a finger moves oftener than the screen does. */
  shown: () => G;
  /** `at rest`, where it is there in one go, and not on its way anywhere: a place chosen. */
  turn(globe: G, atRest?: boolean): void;
  /** Taken hold of, or let go: held, it is not at rest however still it is. */
  hold: (held: boolean) => void;
  watch: (changed: () => void) => () => void;
}

/**
 * How long it is left alone, once let go, before it is taken to be where it
 * is wanted, in milliseconds: long enough to tap a dial again. The page's
 * wool and chart are worked out then, which on a slow phone is most of a
 * second. And for one put there in one go, long enough to be drawn first.
 */
const [rest, seen] = [600, 60];

/**
 * A globe to turn, the one it has come to rest on, and whether it has: from
 * the one a kind is published with. A page is of one kind for as long as it
 * is there: see Sweater.
 */
export const useTurning = (kind: GlobeKind = kinds.earth): { turning: Turning; settled: Globe; resting: boolean } => {
  const [settled, setSettled] = useState(kind.published);
  const [resting, setResting] = useState(true);
  const live = useRef(kind.published);
  const shown = useRef(kind.published);
  const waiting = useRef<number>();
  const frame = useRef<number>();
  useEffect(
    () => () => {
      window.clearTimeout(waiting.current);
      if (frame.current !== undefined) window.cancelAnimationFrame(frame.current);
      frame.current = undefined;
    },
    [],
  );
  const turning = useMemo((): Turning => {
    const watching = new Set<() => void>();
    const show = () => {
      frame.current = undefined;
      shown.current = live.current;
      watching.forEach((changed) => changed());
    };
    const settle = () => {
      setSettled(live.current);
      setResting(true);
    };
    /** How many have hold of it, and whether it has moved since it was last at rest. */
    let holding = 0;
    let moved = false;
    const leave = (after: number) => {
      window.clearTimeout(waiting.current);
      if (holding > 0 || !moved) return;
      waiting.current = window.setTimeout(() => {
        moved = false;
        settle();
      }, after);
    };
    return {
      now: () => live.current,
      shown: () => shown.current,
      turn: (globe, atRest) => {
        // Always one that can be kept: what is seen is what would be knitted.
        live.current = kind.keep(globe);
        frame.current ??= window.requestAnimationFrame(show);
        setResting(false);
        moved = true;
        leave(atRest ? seen : rest);
      },
      hold: (held) => {
        holding = Math.max(0, holding + (held ? 1 : -1));
        leave(rest);
      },
      watch: (changed) => {
        watching.add(changed);
        return () => watching.delete(changed);
      },
    };
  }, [kind]);
  return { turning, settled, resting };
};

/** The globe in hand, as it is turned. */
export const useLive = <G extends Globe>(turning: Turning<G>): G => useSyncExternalStore(turning.watch, turning.shown);

/** Something worked out when it is first asked for, and again only once what it is worked out from has changed. */
export const useWhenAsked = <T>(make: () => T, of: unknown[]): (() => T) => {
  // With what is to make it, as it was then: a page drawn again for something else, or half drawn and left, does not change it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const made = useMemo((): { make: () => T; value?: T } => ({ make }), of);
  return useCallback(() => (made.value ??= made.make()), [made]);
};
