import type { BeadId } from "../../../pattern/beads";
import { layable } from "../../../globe/layable";
import { layOut, skySlots } from "../../../globe/sky/lay";
import { publishedSky } from "../../../globe/sky/which";
import { type Globe, type JumperWords, colourway, globeJumper, spindrift } from "../earth/jumper";
import type { Colourway, SlotId } from "../types";

/**
 * A sky jumper: the night sky in two yarns, the Milky Way across the night,
 * with a bead for every star. jumpers.whichlooklike.space's, brought here.
 * It is the Earth's jumper with the sky laid on it instead - the same
 * knitting, stitch for stitch, so it hangs as that does. See globe/sky for
 * the sky, and earth/jumper for the garment.
 *
 * Its sizes are published with Orion at the front and a bead a star, as any
 * design's are published with their charts: see publishedSky.
 */

const white = () => spindrift("C", "White", "304", "#f1f1e7");

/** The night, the Milky Way, and the white the stars are where they are knitted. */
const colourways: Colourway[] = [
  colourway("deep-space", "Deep space", [spindrift("A", "Dark Navy", "730", "#1e1e24"), spindrift("B", "Aubretia", "1300", "#55458b"), white()]),
  colourway("blue-hour", "Blue hour", [spindrift("A", "Gentian", "710", "#302f4f"), spindrift("B", "Mirage", "722", "#627691"), white()]),
  colourway("aurora", "Aurora", [spindrift("A", "Admiral Navy", "727", "#2a2a3b"), spindrift("B", "Mermaid", "688", "#327c7f"), white()]),
  colourway("nebula", "Nebula", [spindrift("A", "Mulberry", "598", "#312833"), spindrift("B", "Raspberry", "1260", "#7b3751"), white()]),
  colourway("undyed", "Undyed", [spindrift("A", "Shetland Black", "101", "#2d2824"), spindrift("B", "Mogit", "107", "#a08b73"), spindrift("C", "Natural White", "104", "#eae5c6")]),
];

const sky: Globe = {
  of: "sky",
  designer: "Sweat Shop, after whichlooklike.space",
  credit: "The stars and the Milky Way from Olaf Frohn's d3-celestial",
  slots: skySlots,
  slotRoles: {
    A: "the night: the main colour, and the ribbing",
    B: "the Milky Way",
    C: "the stars, where they are knitted and not beads",
  },
  spareSlots: ["C"],
  // A map, not a band: the night runs on for a hundred stitches and more, the Milky Way's yarn caught behind the work. The stars are a third colour where they are knitted.
  rules: { colours: 3, float: Infinity },
  colourways,
  afresh: "The sky is laid afresh on the jumper as it comes out at this tension, each star on the stitch nearest to it.",
  lay: (construction, { knitting }, size) => {
    const fabric = layable(knitting, construction, size.id, size);
    const laid = layOut(fabric, publishedSky);
    const out = new Array<SlotId | 0>(knitting.stitches.length).fill(0);
    fabric.ids.forEach((stitch, i) => (out[stitch] = skySlots[laid.yarns[i]]));
    return { slots: out, beads: new Map<number, BeadId>(laid.at.map((i, k) => [fabric.ids[i], laid.beads[k]])) };
  },
};

export const skyJumper = (words: JumperWords) => globeJumper(sky, words);
