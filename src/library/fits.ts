import type { Tension } from "../pattern/design";
import { type Fitted, type Fitter, FitterLost } from "./fit";

/**
 * Every way a sweater might be made, recalculated for one tension: each of a
 * family's designs, in each size, either way up.
 *
 * A knitter who has given their tension goes on choosing - another size, a
 * fitted yoke, from the bottom up - and each choice is another pattern, some
 * seconds' work. So they are all worked out while the knitter looks at the
 * first, a choice away from what they are looking at before two, and a
 * choice worked out is there when it is made.
 */

/** One way the sweater might be made. */
export interface Way {
  design: string;
  sizeId: string;
  bottomUp: boolean;
}

export const wayKey = ({ design, sizeId, bottomUp }: Way): string => `${design} ${sizeId} ${bottomUp ? "up" : "down"}`;

/**
 * What working one out came to: the pattern; or why there is none. `failed`
 * is a way that can't be laid out at this tension, whoever asks - a child's
 * size of too few rounds for a picture the design won't go without - and is
 * no other way's trouble: the tension stands, for every way that can. `lost`
 * is one that could not be worked out at all, and might be if asked again.
 */
export type Settled = { at: "shown"; fitted: Fitted } | { at: "failed" | "lost"; why: string };

/**
 * Work out every way there is, one after another. `next` says which, each
 * time one is done, so that what the knitter is looking at now is always the
 * next to be worked out; none, and it is finished. `begun` and `progress`
 * tell of the one in hand, and `settled` what it came to.
 *
 * One that can't be laid out is settled, and the rest gone on with. But
 * where the first asked for finds nowhere to be worked out - it could not be
 * fetched - no other will, and `lost` is told so.
 */
export const workThrough = async (
  fitter: Fitter,
  tension: Tension,
  next: () => Way | undefined,
  on: { begun: (way: Way) => void; progress: (fraction: number) => void; settled: (way: Way, came: Settled) => void; lost: (why: string) => void },
): Promise<void> => {
  let answered = false;
  for (let way = next(); way; way = next()) {
    on.begun(way);
    let fitted: Fitted | undefined;
    try {
      const { design, sizeId, bottomUp } = way;
      const unfitted = await fitter.ask({ design, sizeId, tension, ...(bottomUp ? { bottomUp } : {}) }, { progress: on.progress, fitted: (one) => (fitted ??= one) });
      on.settled(way, fitted ? { at: "shown", fitted } : { at: "failed", why: unfitted.map((not) => not.why).join(" ") });
    } catch (error) {
      const why = error instanceof Error ? error.message : String(error);
      const lost = error instanceof FitterLost;
      if (lost && !answered) return on.lost(why);
      on.settled(way, { at: lost ? "lost" : "failed", why });
    }
    answered = true;
  }
};

/**
 * The ways, nearest first to the one the knitter is looking at: that one;
 * the other designs in its size, those a single choice away before those
 * two; its own other sizes, the next one up or down before the furthest; and
 * then the rest. And each the two ways up together, the one looked at first:
 * they are one plan, and the second is only that turned over.
 */
export const nearestFirst = (ways: Way[], now: Way, sizes: string[], choicesApart: (design: string) => number): Way[] => {
  const at = sizes.indexOf(now.sizeId);
  const away = ({ design, sizeId }: Way) => {
    const [choices, along] = [choicesApart(design), Math.abs(sizes.indexOf(sizeId) - at)];
    if (along === 0) return choices;
    return (choices === 0 ? 100 : 1000 * choices) + along;
  };
  const sweaters = new Map<string, Way[]>();
  for (const way of ways) {
    const key = `${way.design} ${way.sizeId}`;
    sweaters.set(key, [...(sweaters.get(key) ?? []), way]);
  }
  return [...sweaters.values()]
    .sort(([a], [b]) => away(a) - away(b))
    .flatMap((both) => [...both.filter((way) => way.bottomUp === now.bottomUp), ...both.filter((way) => way.bottomUp !== now.bottomUp)]);
};
