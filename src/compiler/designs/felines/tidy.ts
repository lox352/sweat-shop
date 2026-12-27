import { drawFeet, drawHands, paint, tops } from "./claws";
import { drawEars } from "./ears";
import { faceCells, idealise, middleOf } from "./face";
import { CannotTidy, type FelineId, type Gauge } from "./geometry";
import { type Whiskered, tidyWhiskers } from "./whiskers";

/**
 * The felines tidied as pixel art, from the model's drawing at a size: each
 * face drawn again from even glyphs (face.ts), the whites of its ears as two
 * even triangles (ears.ts), the back one's whiskers and the cheeks they grow
 * from too (whiskers.ts), and the claws (claws.ts) - the
 * front one's hands' and both ones' feet's drawn from glyphs, the back one's
 * hands' left as traced - each hand's and foot's top straight over its
 * claws' ends.
 */
export const tidying: Record<FelineId, { tracedHands: boolean; pupils: boolean; whiskers: boolean }> = {
  left: { tracedHands: false, pupils: false, whiskers: false },
  right: { tracedHands: true, pupils: true, whiskers: true },
};

export interface Tidied {
  grid: number[][];
  /** The face's middle column. */
  mid: number;
  /** The whiskers drawn again, where they are: none where they are left as traced. */
  whiskers?: Omit<Whiskered, "grid">;
}

/**
 * A feline tidied: `drawn` is it as the model draws it, with no claws but its
 * hands' if they are left as traced. Throws where it can't be tidied at this
 * size.
 */
export const tidy = (id: FelineId, width: number, gauge: Gauge, drawn: number[][]): Tidied => {
  const how = tidying[id];
  const mid = middleOf(id, width, gauge);
  const face = faceCells(id, width, gauge, mid);
  let g = idealise(id, width, gauge, drawn, mid, face, how.pupils);
  let whiskers: Tidied["whiskers"];
  if (how.whiskers)
    try {
      ({ grid: g, ...whiskers } = tidyWhiskers(id, width, gauge, g, mid, face.cells));
    } catch (e) {
      // Too small for its whiskers to stand clear: they are left as traced, and the rest tidied all the same.
      if (!(e instanceof CannotTidy)) throw e;
    }
  // After the whiskers, which may move an ear to join it to one.
  g = drawEars(id, width, gauge, g);
  const feet = drawFeet(id, width, gauge);
  if (how.tracedHands) return { grid: tops(paint(g, feet.flat()), feet), mid, whiskers };
  const { claws, n } = drawHands(id, width, gauge, drawn);
  return { grid: tops(paint(g, [...claws, ...feet.flat()]), [claws.slice(0, n), claws.slice(n), ...feet]), mid, whiskers };
};
