import type { Laying } from "../maps";
import type { Turn } from "../turn";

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

/** The faintest that can be asked for: every star brighter than this is in the catalogue. */
export const faintestOfAll = 5.5;

/**
 * The sky a jumper is published with: Orion at the middle of the front, his
 * belt level with the underarms, as he stands in the sky, with the Pole Star near the
 * neck, and every star brighter than magnitude 5 a bead.
 */
export const publishedSky: Sky = { lat: 0, lon: -83.8, tilt: 0, stars: "beads", faintest: 5, edge: 1, faded: false, outside: false };
