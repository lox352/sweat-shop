import type { Laying } from "../maps";
import type { Turn } from "../turn";
import { isLaid, keptLaying, keptTurn } from "../which";

/**
 * Which sky is laid on a jumper: how it is turned and laid, and what is in
 * it. All that a page needs to know of one until it is drawn: the stars
 * themselves, and the laying of them, are the catalogue's and lay's.
 */
export interface OnTheSky {
  /** What a star is: a bead slid onto a stitch, or a stitch knitted in a yarn of its own. */
  stars: "beads" | "yarn";
  /** Stars brighter than this magnitude are on it. */
  faintest: number;
  /** Which of the Milky Way's five outlines is its edge, 1 the widest. */
  edge: number;
  /** The Milky Way faded out from its heart, stitch by stitch, rather than all one. */
  faded: boolean;
  /** The sky as on a globe of the stars, looked at from outside it, and not as it is seen from the Earth. */
  outside: boolean;
}
export interface Sky extends Turn, OnTheSky, Laying {}

/** The faintest that can be asked for: every star brighter than this is in the catalogue. And the brightest. */
export const [faintestOfAll, brightestOfAll] = [5.5, 1];

/**
 * The sky a jumper is published with: Orion at the middle of the front, his
 * belt level with the underarms, as he stands in the sky, with the Pole Star
 * near the neck, and every star brighter than magnitude 5 a bead.
 */
export const publishedSky: Sky = { lat: 0, lon: -83.8, tilt: 0, stars: "beads", faintest: 5, edge: 1, faded: false, outside: false };

const tenths = (magnitude: number) => Math.round(magnitude * 10) / 10;

/** A sky as it is kept: see keptEarth. */
export const keptSky = (sky: Sky): Sky => ({
  ...keptTurn(sky),
  stars: sky.stars,
  faintest: tenths(Math.max(brightestOfAll, Math.min(faintestOfAll, sky.faintest))),
  edge: sky.edge,
  faded: sky.faded,
  outside: sky.outside,
  ...keptLaying(sky),
});

/** Whether something read back is a sky, as it is kept. */
export const isSky = (value: unknown): value is Sky => {
  if (!isLaid(value)) return false;
  const { stars, faintest, edge, faded, outside } = value as Partial<Sky>;
  return (stars === "beads" || stars === "yarn") &&
    typeof faintest === "number" && faintest >= brightestOfAll && faintest <= faintestOfAll && tenths(faintest) === faintest &&
    [1, 2, 3, 4, 5].includes(edge as number) && typeof faded === "boolean" && typeof outside === "boolean";
};

const skyKeys = ["lat", "lon", "tilt", "stars", "faintest", "edge", "faded", "outside", "map", "seam", "once"] as const;
/** Whether two skies are the same one. */
export const sameSky = (a: Sky, b: Sky): boolean => skyKeys.every((key) => a[key] === b[key]);
