import { useCallback, useEffect, useRef, useState } from "react";
import { type Laying, type MapId, layingBy, mapOf, wantsMaps } from "../../globe/maps";
import type { Earth } from "../../globe/which";
import { askForMapsAgain, loadMaps, mapsFailed, mapsToHand } from "../../library/maps";
import type { Turning } from "./useTurning";

/** How the Earth is laid, for the page it is chosen on. */
export interface Choosing {
  /** The way just chosen, while its size's file of maps is on its way: what would be started is not yet what was asked for. */
  coming: Laying | undefined;
  /** Why it is not laid as it was asked to be, where it could not be. */
  failed: string | undefined;
  /** Lay it by a map, with some places on it twice or each of them once. */
  choose: (map: MapId, twice: boolean) => void;
}

/** What an Earth is laid by where its map can't be had: the same kept true, or shapes, with each place once, which wants no map. */
const without = (earth: Earth): Earth => ({ ...earth, ...layingBy(mapOf(earth) === "sizes" ? "sizes" : "shapes", false) });

/**
 * An Earth as it can be laid on a size of `jumper` (the design's globe's
 * `maps`), and the choosing of how.
 *
 * Another size or neck has maps of its own. Where the Earth is laid by one
 * and they are not to hand this suspends, as its knitting does, while they
 * are fetched. Where they can't be had the knitting still can, so the page
 * goes on, with each place on it once, and says so: only how it was laid is
 * lost, and not everything chosen.
 */
export const useLaid = (jumper: string | undefined, sizeId: string, settled: Earth, turning: Turning): { earth: Earth; choosing: Choosing } => {
  const at = `${jumper}-${sizeId}`;
  const now = useRef({ jumper, sizeId });
  now.current = { jumper, sizeId };
  const [coming, setComing] = useState<Laying>();
  /** What was not to be had, and of which: gone from it, there is nothing more to say. */
  const [failed, setFailed] = useState<{ at: string; why: string }>();
  const asked = useRef(0);

  let lost = false;
  if (wantsMaps(settled) && jumper && !mapsToHand(jumper, sizeId)) {
    if (!mapsFailed(jumper, sizeId)) throw loadMaps(jumper, sizeId).then(() => undefined, () => undefined);
    lost = true;
  }
  useEffect(() => {
    if (!lost) return;
    setFailed({ at, why: "This jumper's map could not be fetched, so each place is on it once." });
    turning.turn(without(turning.now()), true);
    // Once that is what it is, they can be asked for again.
    return askForMapsAgain;
  }, [lost, at, turning]);

  const choose = useCallback(
    async (map: MapId, twice: boolean) => {
      const how = layingBy(map, twice);
      const mine = ++asked.current;
      setFailed(undefined);
      if (wantsMaps(how)) {
        setComing(how);
        // Those of the size the page is of by the time they come.
        for (;;) {
          const { jumper, sizeId } = now.current;
          if (!jumper) return;
          const had = await loadMaps(jumper, sizeId).then(() => true, () => false);
          // Another was chosen while it was coming.
          if (asked.current !== mine) return;
          if (jumper !== now.current.jumper || sizeId !== now.current.sizeId) continue;
          if (had) break;
          askForMapsAgain();
          setComing(undefined);
          return setFailed({ at: `${jumper}-${sizeId}`, why: "That map could not be fetched. Check your connection and try again." });
        }
      }
      setComing(undefined);
      turning.turn({ ...turning.now(), ...how }, true);
    },
    [turning],
  );
  return {
    earth: lost ? without(settled) : settled,
    choosing: { coming, failed: failed?.at === at ? failed.why : undefined, choose: (map, twice) => void choose(map, twice) },
  };
};
