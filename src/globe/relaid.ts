import { cmPerUnit } from "../constants";
import type { Design, Tension } from "../pattern/design";
import { floatCatches } from "../pattern/floats";
import type { SweaterStitches } from "../pattern/knitted";
import { type Stitch, isFabric } from "../pattern/Stitch";
import type { Fabric } from "./fabric";
import { layable } from "./layable";
import { mapped } from "./mapped";
import type { Laying, Maps } from "./maps";

/**
 * A knitting that has a globe on it, with another in its place: the same
 * stitches in the same order, in other yarns. What is the same whatever globe
 * it is; the Earth is laid by laid, and the sky by sky/laid.
 */

/**
 * The knitting with every stitch in another yarn, and with a bead or without:
 * a copy, its floats caught again. What beads it had were its old picture's.
 */
export const dyed = (knitted: SweaterStitches, picture: (stitch: Stitch, made: Stitch[]) => Pick<Stitch, "slot" | "bead">): SweaterStitches => {
  const stitches: Stitch[] = [];
  for (const { catch: caught, bead, ...stitch } of knitted.stitches) {
    void [caught, bead];
    stitches.push({ ...stitch, ...picture(stitch as Stitch, stitches) });
  }
  for (const id of floatCatches(stitches, knitted.rounds, knitted.roundKinds, { every: true })) stitches[id].catch = true;
  return { ...knitted, stitches, knitting: { ...knitted.knitting, stitches } };
};

/**
 * What a globe is laid on: a jumper's fabric, as the way it is to be laid
 * has it looking. Nothing, for a way that wants maps which are not to hand.
 */
export type Layable = (how: Laying) => Fabric | undefined;

/**
 * A globe's design, knitted from the neck down in a size at a tension, to lay
 * a globe on: see layable. `maps` has the size's other maps, once they
 * are fetched: see library/maps. The last way asked for is kept, as a globe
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

/**
 * A picture on the same jumper knitted from the hem and the cuffs up: each
 * stitch in its twin's yarn, with its bead (see pattern/knitted's Twins), and
 * a step in the yarn in hand, as they are when it is turned over. `twin` is
 * the jumper from the neck down with the picture on it, and `from` the
 * edition that is, where it is to be one.
 */
export const asTwin = (up: SweaterStitches, twin: SweaterStitches, from?: string): SweaterStitches => {
  if (!up.twins) throw new Error("it is not knitted from the bottom up");
  const theirs = twin.stitches.filter(isFabric);
  const { fabric } = up.twins;
  let at = 0;
  const laid = dyed(up, (stitch, made) => {
    if (isFabric(stitch)) {
      const { slot, bead } = theirs[fabric[at++]];
      return { slot, ...(bead ? { bead } : {}) };
    }
    // Before the first stitch: the yarn it is cast on in. The first edge is a rib, or as good as one, all in one yarn.
    if (stitch.id === 0) return { slot: theirs[fabric[0]].slot };
    return { slot: made[stitch.type === "graft" ? stitch.links[0] : stitch.id - 1].slot };
  });
  const { from: was, ...twins } = up.twins;
  void was;
  return { ...laid, twins: { ...(from === undefined ? {} : { from }), ...twins } };
};
