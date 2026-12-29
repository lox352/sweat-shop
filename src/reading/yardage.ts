import { Stitch, isFabric } from "../pattern/Stitch";
import type { SizeAbout } from "../pattern/design";

/**
 * How much of each yarn a sweater takes, estimated from its stitches.
 *
 * A design of the site's own has no printed shopping list, so it is worked
 * out: every stitch takes a length of its own yarn, and in a round of two
 * yarns the other one is carried behind it as a float. A third in a round is
 * most often a few stitches of a claw or an eye, which nobody carries right
 * round for; but where a design is in every yarn it has all the way round, as
 * a globe is, each of the others is carried (`carriesAll`). The lengths are
 * estimates for Shetland jumper weight at 28 stitches to 10cm - about 15mm of
 * yarn in a stitch, and a little over a stitch's width in a float - with a
 * tenth added for the swatch, the tails and the knitter's own tension. They
 * say how many balls to buy, rounded up; they are not a promise.
 */
export const metresPerStitch = 0.015;
export const metresPerFloat = 0.0045;
export const margin = 1.1;

/** Metres of each slot, by slot. */
export const metresBySlot = (stitches: Stitch[], rounds: number[][], carriesAll = false): Record<string, number> => {
  const metres: Record<string, number> = {};
  const add = (slot: string, length: number) => {
    metres[slot] = (metres[slot] ?? 0) + length;
  };
  for (const round of rounds) {
    const fabric = round.map((id) => stitches[id]).filter(isFabric);
    const yarns = [...new Set(fabric.map((stitch) => stitch.slot))];
    for (const stitch of fabric) {
      add(stitch.slot, metresPerStitch);
      // The other yarn, or each of them, carried behind.
      if (yarns.length === 2 || carriesAll) for (const yarn of yarns) if (yarn !== stitch.slot) add(yarn, metresPerFloat);
    }
  }
  for (const slot of Object.keys(metres)) metres[slot] *= margin;
  return metres;
};

/** Balls of a given length, rounded up. */
export const ballsFor = (metres: number, ballMetres: number): number =>
  Math.max(1, Math.ceil(metres / ballMetres));

/** Metres of each slot for a size: the pattern's own, where it states them, or estimated from the stitches. */
export const metresFor = (
  /** What of it is the pattern's own, if it says; and whether the design is a globe, every yarn of a round carried round it. */
  size: Pick<SizeAbout, "yardage"> & { carriesAll?: boolean },
  stitches: Stitch[],
  rounds: number[][],
  /** How much more yarn a stitch takes than the estimate's: a knitter's own stitches, bigger or smaller than the pattern's (see tension's yarnPerStitch). */
  perStitch = 1,
): Record<string, number> =>
  size.yardage ?? Object.fromEntries(Object.entries(metresBySlot(stitches, rounds, size.carriesAll)).map(([slot, metres]) => [slot, metres * perStitch]));

/** How many of the rounds are knitted in three yarns or more. */
export const crowdedOf = (stitches: Stitch[], rounds: number[][]): number =>
  rounds.filter((round) => {
    const slots = new Set<string>();
    for (const id of round) if (isFabric(stitches[id])) slots.add(stitches[id].slot);
    return slots.size > 2;
  }).length;
