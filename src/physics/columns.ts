import { type Stitch, isFabric, secondLoop, worksInto } from "../pattern/Stitch";

/**
 * What the next stitch up a column is: what it was worked into, or failing
 * that what it came out of - a KFB's or KBF's second loop, the stitch both
 * its loops were worked into, as a picked-up stitch its edge stitch.
 *
 * Only then the stitch beside it (`across`): the one before it, as the yarn
 * runs. A second loop sent there instead put a stitch's width more on the way
 * up from every increase at the near side of a raglan line, where the next
 * increase is worked into the last one's second loop: a staircase as long as
 * the line, the yarn up from the waist below it far longer than any column,
 * and the waist sagging under each arm, on one side of it and not the other.
 */
export const upFrom = (stitch: Stitch, stitches: Stitch[]): { id: number; across: boolean } | undefined => {
  const worked = worksInto(stitch);
  if (worked.length > 0) return { id: worked[Math.floor(worked.length / 2)], across: false };
  if (stitch.from !== undefined) return { id: stitch.from, across: false };
  if (stitch.links.length > 1 && secondLoop(stitch, stitches[stitch.id - 1])) return { id: stitch.links[0], across: false };
  // A make-one, or a cast-on part way round: the stitch beside it.
  const last = stitch.links[stitch.links.length - 1];
  return last === undefined ? undefined : { id: last, across: true };
};

/** Each stitch's next up its column, by id, or -1 where that is none, or only the stitch beside it. */
export const columnsOf = (stitches: Stitch[]): Int32Array => {
  const above = new Int32Array(stitches.length).fill(-1);
  for (const stitch of stitches) {
    if (!isFabric(stitch)) continue;
    const next = upFrom(stitch, stitches);
    if (next && !next.across && isFabric(stitches[next.id])) above[stitch.id] = next.id;
  }
  return above;
};
