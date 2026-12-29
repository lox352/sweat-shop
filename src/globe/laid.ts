import type { SweaterStitches } from "../pattern/knitted";
import { slots, yarnsOf } from "./lay";
import { type Layable, dyed } from "./relaid";
import type { Earth } from "./which";

/**
 * A knitting that has the Earth on it, with another Earth laid in its place:
 * each stitch in the yarn of what it lies over now, and the floats that makes
 * caught. Laid with the Earth it is published with, a published knitting is
 * itself again, to the stitch. From the bottom up, it is its twin's: see relaid.
 */

/** An Earth on a jumper knitted from the neck down. */
export const withEarth = (knitted: SweaterStitches, on: Layable, earth: Earth): SweaterStitches => {
  const fabric = on(earth);
  if (!fabric) throw new Error("the maps this Earth is laid by have not been fetched");
  const yarns = yarnsOf(fabric, earth);
  const slotOf = new Map<number, string>();
  fabric.ids.forEach((id, i) => slotOf.set(id, slots[yarns[i]]));
  // A step is in the yarn the script worked it in: it has none of its own.
  return dyed(knitted, (stitch) => ({ slot: slotOf.get(stitch.id) ?? stitch.slot }));
};
