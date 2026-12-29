import { earthJumper } from "./earth/design";

/**
 * The whole Earth on a jumper with a round yoke. See earth/design.ts.
 */
export default earthJumper({
  id: "earth-round",
  name: "Whole Earth, round yoke",
  story:
    "The whole Earth, wrapped once round a jumper: the North Pole at the " +
    "neck, the equator level with the underarms, Antarctica round the hem and " +
    "each cuff. Africa and Europe are at the front and the Pacific is at the " +
    "back. Every stitch is in the yarn of the place it lies over - sea, land, " +
    "ice or desert - on a map that keeps the shape of each country as the " +
    "jumper hangs, and is cut down the sides, under the arms. Knitted from " +
    "the neck down with a round yoke, which grows evenly all the way round.",
  construction: "round",
  neck: "rib",
});
