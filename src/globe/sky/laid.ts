import type { SweaterStitches } from "../../pattern/knitted";
import { type Layable, dyed } from "../relaid";
import { layOut, skySlots } from "./lay";
import type { Sky } from "./which";

/** A sky on a jumper knitted from the neck down, in place of the one it has: as laid has it for the Earth, and each star's bead with it. */
export const withSky = (knitted: SweaterStitches, on: Layable, sky: Sky): SweaterStitches => {
  const fabric = on(sky);
  if (!fabric) throw new Error("the maps this sky is laid by have not been fetched");
  const { yarns, at, beads } = layOut(fabric, sky);
  const place = new Map<number, number>();
  fabric.ids.forEach((id, i) => place.set(id, i));
  const beadAt = new Map(at.map((i, k) => [i, beads[k]]));
  return dyed(knitted, (stitch) => {
    const i = place.get(stitch.id);
    if (i === undefined) return { slot: stitch.slot };
    const bead = beadAt.get(i);
    return { slot: skySlots[yarns[i]], ...(bead ? { bead } : {}) };
  });
};
