import type { Colourway, SlotId } from "../types";
import { slots, yarnsOf } from "../../../globe/lay";
import { layable } from "../../../globe/layable";
import { publishedEarth } from "../../../globe/which";
import { type Globe, type JumperWords, colourway, globeJumper, spindrift } from "./jumper";

/**
 * An Earth jumper: the whole Earth in four yarns, its poles at the neck and
 * the hem, its equator level with the underarms. jumpers.whichlooklike.earth's,
 * brought here. See knit for the knitting, jumper for the garment,
 * which the sky's jumpers are too, and globe/lay for the Earth laid on it.
 * Each design is a call to this with a yoke and a neck.
 *
 * Its sizes are published with Africa and Europe at the front and everything
 * on the map, as any design's are published with their charts: see
 * publishedEarth.
 */

/** The sea, the land, the ice and the desert: as the Earth is from above, and four other Earths. */
const colourways: Colourway[] = [
  colourway("from-above", "From above", [
    spindrift("A", "Clyde Blue", "168", "#526b9b"),
    spindrift("B", "Moss", "147", "#515e36"),
    spindrift("C", "White", "304", "#f1f1e7"),
    spindrift("D", "Camel", "141", "#bba080"),
  ]),
  colourway("old-atlas", "Old atlas", [
    spindrift("A", "Cloud", "764", "#b6d2d5"),
    spindrift("B", "Laurel", "329", "#8da080"),
    spindrift("C", "White", "304", "#f1f1e7"),
    spindrift("D", "Burnt Ochre", "423", "#b68f49"),
  ]),
  colourway("deep-water", "Deep water", [
    spindrift("A", "Nighthawk", "1020", "#2e5560"),
    spindrift("B", "Willow", "769", "#a6b699"),
    spindrift("C", "Natural White", "104", "#eae5c6"),
    spindrift("D", "Gold", "289", "#cfb151"),
  ]),
  colourway("undyed", "Undyed", [
    spindrift("A", "Shaela", "102", "#625d54"),
    spindrift("B", "Mooskit", "106", "#bdb099"),
    spindrift("C", "Natural White", "104", "#eae5c6"),
    spindrift("D", "Mogit", "107", "#a08b73"),
  ]),
  colourway("by-moonlight", "By moonlight", [
    spindrift("A", "Dark Navy", "730", "#1e1e24"),
    spindrift("B", "Mirage", "722", "#627691"),
    spindrift("C", "Cloud", "764", "#b6d2d5"),
    spindrift("D", "Twilight", "175", "#7e8596"),
  ]),
];

const earth: Globe = {
  of: "earth",
  designer: "Sweat Shop, after whichlooklike.earth",
  credit: "The Earth, its seas, lands, ice and deserts to a third of a degree",
  slots,
  slotRoles: {
    A: "the sea: the main colour",
    B: "land",
    C: "ice, and the ribbing where it meets the poles",
    D: "desert",
  },
  // A map, not a band: an ocean runs on for a hundred stitches and more, a float to be caught behind the work, and a round that crosses a desert and an ice cap is in all four.
  rules: { colours: 4, float: Infinity },
  colourways,
  afresh: "The Earth is laid afresh on the jumper as it comes out at this tension, a stitch at a time: finer stitches draw a finer coastline.",
  lay: (construction, { knitting }, size) => {
    const fabric = layable(knitting, construction, size.id, size);
    const yarns = yarnsOf(fabric, publishedEarth);
    const out = new Array<SlotId | 0>(knitting.stitches.length).fill(0);
    fabric.ids.forEach((stitch, i) => (out[stitch] = slots[yarns[i]]));
    return { slots: out };
  },
};

export const earthJumper = (words: JumperWords) => globeJumper(earth, words);
