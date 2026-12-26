import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Tension } from "../pattern/design";
import { fitter } from "../library/fit";
import { type Settled, type Way, wayKey, workThrough } from "../library/fits";

/** What there is of one way the sweater might be made: nothing yet, its turn come, or what it came to. */
export type WayFit = { at: "waiting" } | { at: "working"; fraction: number } | Settled;

interface Found {
  /** The tension all this was worked out for: another is another question, and none of it an answer. */
  tension?: Tension;
  settled: ReadonlyMap<string, Settled>;
  working?: { key: string; fraction: number };
  /** Why nothing more can be worked out, where nothing can. */
  lost?: string;
}

const nothing: Found = { settled: new Map() };
const waiting: WayFit = { at: "waiting" };

/**
 * Every way a sweater might be made, recalculated for a knitter's tension
 * from the moment they give it (see library/fits), and what there is of each
 * so far. `ways` are all of them, in the order they are wanted: the first
 * not yet worked out is the next to be. Another tension begins again, and
 * none stops it, as leaving the page does. The same one given again, as
 * another object, is asked for again.
 */
export const useFits = (ways: Way[], tension: Tension | undefined) => {
  const [found, setFound] = useState(nothing);
  const wanted = useRef(ways);
  useLayoutEffect(() => {
    wanted.current = ways;
  }, [ways]);

  useEffect(() => {
    if (!tension) return setFound(nothing);
    const at = fitter();
    let settled: ReadonlyMap<string, Settled> = new Map();
    let live = true;
    const show = (now: Omit<Found, "tension" | "settled">) => live && setFound({ tension, settled, ...now });
    let key = "";
    /** How far the one in hand has got, told of the one looked at and no other: the page is not drawn again for the rest until each is done. */
    const reached = (fraction: number) => {
      if (wanted.current[0] && key === wayKey(wanted.current[0])) show({ working: { key, fraction } });
    };
    void workThrough(at, tension, () => (live ? wanted.current.find((way) => !settled.has(wayKey(way))) : undefined), {
      begun: (way) => {
        key = wayKey(way);
        reached(0);
      },
      progress: reached,
      settled: (way, came) => {
        settled = new Map(settled).set(wayKey(way), came);
        show({});
      },
      lost: (lost) => show({ lost }),
    });
    return () => {
      live = false;
      at.stop();
    };
  }, [tension]);

  const now = found.tension === tension ? found : nothing;
  return useCallback(
    (way: Way): WayFit => {
      const key = wayKey(way);
      const { settled, working, lost } = now;
      return settled.get(key) ?? (lost ? { at: "failed", why: lost } : working?.key === key ? { at: "working", fraction: working.fraction } : waiting);
    },
    [now],
  );
};
