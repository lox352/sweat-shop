import hangs from "./hangs.json";

/**
 * How a jumper of a construction and a size hangs when it is worn, as ratios
 * of its lengths then to its lengths as knitted, at evenly spaced places down
 * each piece: what a map laid on it is measured by (see latitudes). Worked
 * out once, by jumpers.whichlooklike.earth, from its own jumpers settled on a
 * body - the same knitting, at 28 stitches and 32 rounds to 10cm. The
 * children's sizes were settled for this site in the same way: see
 * scripts/maps-children.
 */
export interface Hang {
  /** Up the columns of the yoke, by place from the neck (rows) and longitude from -180 (columns). */
  yokeRise: number[][];
  /** Round each round of the yoke, by place from the neck. */
  yokeRound: number[];
  bodyRise: number[];
  bodyRound: number[];
  /** Both sleeves alike. */
  sleeveRise: number[];
  sleeveRound: number[];
}

/** How a construction hangs at a size; none for one never settled, whose map is measured as it lies flat. */
export const hangOf = (construction: string, size: string): Hang | undefined => (hangs as Record<string, Record<string, Hang>>)[construction]?.[size];
