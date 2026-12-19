import { isFabric } from "../pattern/Stitch";
import type { SweaterStitches } from "../pattern/knitted";
import { type SoFar, isWorked } from "./places";

/**
 * Which stitches of a sweater knitted from the top down are worked, where it
 * stands for its twin knitted from the bottom up (see compiler/engine/bottom-up).
 *
 * A sweater knitted from the bottom up is the same sweater, stitch for stitch,
 * and is drawn as the one it was turned over from, in that one's shape: its
 * sleeves come first, from the cuffs, then the body, and the yoke last. The
 * few stitches the top down makes that the bottom up never does - a make-one
 * a decrease takes in - are worked with the stitch that stands half way over
 * each, where the twins say, and otherwise with the one beside it in its
 * round that the bottom up does make.
 */

/** For each stitch of the top down's fabric, in the order a picture of it draws them, the id of the stitch of the bottom up's that works it; -1 for none. */
const workedBy = (knitting: SweaterStitches, twin: SweaterStitches): Int32Array => {
  const placeOf = new Int32Array(twin.stitches.length).fill(-1);
  let theirs = 0;
  for (const stitch of twin.stitches) if (isFabric(stitch)) placeOf[stitch.id] = theirs++;
  const by = new Int32Array(theirs).fill(-1);
  const twins = knitting.twins;
  if (!twins) return by;
  const ours = knitting.stitches.filter(isFabric);
  ours.forEach((stitch, place) => {
    const at = twins.fabric[place];
    if (at >= 0 && at < theirs) by[at] = stitch.id;
  });
  for (const [place, at] of twins.over) if (at >= 0 && at < theirs && ours[place]) by[at] = ours[place].id;
  for (const round of twin.rounds) {
    round.forEach((id, k) => {
      const at = placeOf[id] ?? -1;
      if (at < 0 || by[at] >= 0) return;
      // The nearest stitch beside it, either way round, that the bottom up makes.
      for (let d = 1; d < round.length; d++) {
        const beside = [round[(k - d + round.length) % round.length], round[(k + d) % round.length]]
          .map((one) => placeOf[one] ?? -1)
          .find((there) => there >= 0 && by[there] >= 0);
        if (beside !== undefined) {
          by[at] = by[beside];
          break;
        }
      }
    });
  }
  return by;
};

const known = new WeakMap<SweaterStitches, { twin: SweaterStitches; by: Int32Array }>();

/** A 1 for each stitch of the top down's fabric whose twin is worked, in the order a picture of it draws them; 0 for the rest. */
export const twinWorked = (knitting: SweaterStitches, twin: SweaterStitches, soFar: SoFar): Float32Array => {
  let found = known.get(knitting);
  if (!found || found.twin !== twin) {
    found = { twin, by: workedBy(knitting, twin) };
    known.set(knitting, found);
  }
  const { by } = found;
  const worked = new Float32Array(by.length);
  for (let at = 0; at < by.length; at++) if (by[at] >= 0 && isWorked(soFar, by[at])) worked[at] = 1;
  return worked;
};
