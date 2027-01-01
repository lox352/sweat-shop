import { skyJumper } from "./sky/design";

/**
 * The night sky on a jumper with a fitted yoke and a plain neck. See sky/design.ts.
 */
export default skyJumper({
  id: "sky-fitted-plain",
  name: "Night Sky, fitted yoke, plain neck",
  story:
    "The night sky, wrapped once round a jumper as it is seen from the Earth: " +
    "Orion at the front, his belt level with the underarms, the sky's equator " +
    "all the way round there, and the Pole Star over the neck. The stars to " +
    "the fifth magnitude are beads - bigger for a brighter star, and in the " +
    "star's own colour, from blue-white Rigel to copper Betelgeuse - each " +
    "slid onto the stitch it falls on, but for the few that fall where there " +
    "is no jumper. The Milky Way is knitted, in a second yarn, " +
    "and the constellations embroidered on at the end, star to star in white. " +
    "Knitted from the neck down with a yoke whose increases go where a body " +
    "has room for them, over the shoulders and the top of the chest - and its " +
    "neck is left plain, to roll over a little at its edge.",
  construction: "fitted",
  neck: "plain",
});
