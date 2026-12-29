import type { Design, Tension } from "../pattern/design";
import { floatCatches } from "../pattern/floats";
import type { SweaterStitches } from "../pattern/knitted";
import { type Stitch, isFabric } from "../pattern/Stitch";
import { cmPerUnit } from "../constants";
import type { Fabric } from "./fabric";
import { layable, slots, yarnsOf } from "./lay";
import { mapped } from "./mapped";
import type { Laying, Maps } from "./maps";
import type { Earth } from "./which";

/**
 * A knitting that has the Earth on it, with another Earth laid in its place:
 * the same stitches in the same order, each in the yarn of what it lies over
 * now, and the floats that makes caught. Laid with the Earth it is published
 * with, a published knitting is itself again, to the stitch.
 */

/** The knitting with every stitch in another yarn: a copy, its floats caught again. What beads it had were its old picture's. */
const dyed = (knitted: SweaterStitches, slotOf: (stitch: Stitch, made: Stitch[]) => string): SweaterStitches => {
  const stitches: Stitch[] = [];
  for (const { catch: caught, bead, ...stitch } of knitted.stitches) {
    void [caught, bead];
    stitches.push({ ...stitch, slot: slotOf(stitch as Stitch, stitches) });
  }
  for (const id of floatCatches(stitches, knitted.rounds, knitted.roundKinds, { every: true })) stitches[id].catch = true;
  return { ...knitted, stitches, knitting: { ...knitted.knitting, stitches } };
};

/**
 * What an Earth is laid on: a jumper's fabric, as the way it is to be laid
 * has it looking. Nothing, for a way that wants maps which are not to hand.
 */
export type Layable = (how: Laying) => Fabric | undefined;

/**
 * A globe's design, knitted from the neck down in a size at a tension, to lay
 * an Earth on: see lay's layable. `maps` has the size's other maps, once they
 * are fetched: see library/maps. The last way asked for is kept, as an Earth
 * is turned many times for each time it is laid another way.
 */
export const layableOf = (design: Pick<Design, "globe">, sizeId: string, knitted: SweaterStitches, tension: Tension, maps: () => Maps | undefined = () => undefined): Layable => {
  if (!design.globe) throw new Error("there is no globe on this design");
  const published = layable(knitted.knitting, design.globe.yoke, sizeId, tension);
  let last: (Laying & { fabric: Fabric }) | undefined;
  return ({ map, seam, once }) => {
    if (!map) return published;
    if (last?.map === map && last.seam === seam && last.once === once) return last.fabric;
    if (once) {
      last = { map, once, fabric: layable(knitted.knitting, design.globe!.yoke, sizeId, tension, true) };
      return last.fabric;
    }
    const theirs = maps();
    if (!theirs) return undefined;
    last = { map, seam, fabric: mapped(knitted.knitting, published, theirs, { map, seam }, knitted.knitting.roundHeight * cmPerUnit(tension)) };
    return last.fabric;
  };
};

/** An Earth on a jumper knitted from the neck down. */
export const withEarth = (knitted: SweaterStitches, on: Layable, earth: Earth): SweaterStitches => {
  const fabric = on(earth);
  if (!fabric) throw new Error("the maps this Earth is laid by have not been fetched");
  const yarns = yarnsOf(fabric, earth);
  const slotOf = new Map<number, string>();
  fabric.ids.forEach((id, i) => slotOf.set(id, slots[yarns[i]]));
  // A step is in the yarn the script worked it in: it has none of its own.
  return dyed(knitted, (stitch) => slotOf.get(stitch.id) ?? stitch.slot);
};

/**
 * And on the same jumper knitted from the hem and the cuffs up: each stitch
 * in its twin's yarn (see pattern/knitted's Twins), and a step in the yarn in
 * hand, as they are when it is turned over. `twin` is the jumper from the
 * neck down with the Earth on it, and `from` the edition that is, where it is to be one.
 */
export const withTwinsEarth = (up: SweaterStitches, twin: SweaterStitches, from?: string): SweaterStitches => {
  if (!up.twins) throw new Error("it is not knitted from the bottom up");
  const theirs = twin.stitches.filter(isFabric);
  const { fabric } = up.twins;
  let at = 0;
  const laid = dyed(up, (stitch, made) => {
    if (isFabric(stitch)) return theirs[fabric[at++]].slot;
    // Before the first stitch: the yarn it is cast on in. The first edge is a rib, or as good as one, all in one yarn.
    if (stitch.id === 0) return theirs[fabric[0]].slot;
    return made[stitch.type === "graft" ? stitch.links[0] : stitch.id - 1].slot;
  });
  const { from: was, ...twins } = up.twins;
  void was;
  return { ...laid, twins: { ...(from === undefined ? {} : { from }), ...twins } };
};
