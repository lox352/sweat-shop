import { skyJumper } from "./sky/design";

/**
 * The night sky on a jumper with a raglan yoke and a plain neck. See sky/design.ts.
 */
export default skyJumper({
  id: "sky-raglan-plain",
  name: "Night Sky, raglan, plain neck",
  story:
    "The night sky, wrapped once round a jumper as it is seen from the Earth: " +
    "Orion at the front, his belt level with the underarms, the sky's equator " +
    "all the way round there, and the Pole Star over the neck. The stars to " +
    "the fifth magnitude are beads - bigger for a brighter star, and in the " +
    "star's own colour, from blue-white Rigel to copper Betelgeuse - each " +
    "slid onto the stitch it falls on, but for the few that fall where there " +
    "is no jumper. The Milky Way is knitted, in a second yarn, " +
    "and the constellations embroidered on at the end, star to star in white. " +
    "Knitted from the neck down as a raglan: the yoke grows at four lines, " +
    "from the neck to the underarms - and its neck is left plain, to roll " +
    "over a little at its edge.",
  construction: "raglan",
  neck: "plain",
});
