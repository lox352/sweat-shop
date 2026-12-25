import { cmPerUnit } from "../../constants";
import type { Tension } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import { isFabric } from "../../pattern/Stitch";
import { pose } from "../../physics/pose";
import { lay } from "../../worn/lay";
import type { Worn } from "../../worn/worn";
import { extremesOf } from "./framing";

export interface Placed {
  /** Where every stitch is, in centimetres: three numbers a stitch, by id. */
  positions: Float32Array;
  /** The stitches at the edges of its silhouette: see framing. */
  extremes: [number, number, number][];
}

const known = new WeakMap<SweaterStitches, { worn?: Worn; stitchesPer10cm: number; placed: Placed }>();

/**
 * Where a knitting's stitches are drawn: on the shape its size is worn in, or
 * laid out as the settling starts (see physics/pose) where there is none. In
 * centimetres either way, by its own tension, so that any two are their true
 * sizes side by side.
 *
 * Worked out once a knitting, while it is drawn in the same shape: it is a
 * good part of a second for a phone, and a colourway changed is no reason to.
 */
export const place = (knitted: SweaterStitches, tension: Pick<Tension, "stitchesPer10cm">, worn?: Worn): Placed => {
  const { stitchesPer10cm } = tension;
  const was = known.get(knitted);
  if (was && was.worn === worn && was.stitchesPer10cm === stitchesPer10cm) return was.placed;
  // A shape is some knitting of the size, and has the pieces this one has; if a design is ever made of others, it is laid out until it is settled.
  const fits = worn && knitted.knitting.roundPieces.every((piece) => worn[piece]);
  const positions = fits ? lay(knitted.knitting, tension, worn) : pose(knitted.knitting).positions.map((value) => value * cmPerUnit(tension));
  const placed = { positions, extremes: extremesOf(positions, knitted.stitches.filter(isFabric).map((stitch) => stitch.id)) };
  known.set(knitted, { worn, stitchesPer10cm, placed });
  return placed;
};
