import { type Worn, readWorn } from "../../worn/worn";
import shapes from "./shapes.json";

/**
 * How each size of each design hangs on the person it is worn by: settled
 * once, by scripts/settle.mjs, and served as it is from public/shapes.
 *
 * One shape a size, not one an edition. A shape is surfaces and no stitches
 * (see worn/worn), and whatever knitting of the size is in hand is laid on
 * it: the size's edition now or one it has moved on from, or one worked out
 * for its knitter at another tension.
 */
export const shapeOf = (sweaterId: string, sizeId: string): string | undefined => (shapes as Record<string, string>)[`${sweaterId}--${sizeId}`];

/** Where a shape is served, by its name. The name is a hash, so the service worker keeps it for good (see scripts/service-worker.js). */
export const shapeUrl = (name: string): string => `${import.meta.env.BASE_URL}shapes/${name}.bin`;

/** A shape by its name, or nothing where it can't be had. */
export const loadShape = async (name: string): Promise<Worn | undefined> => {
  try {
    const response = await fetch(shapeUrl(name));
    return response.ok ? readWorn(await response.arrayBuffer()) : undefined;
  } catch {
    return undefined;
  }
};
