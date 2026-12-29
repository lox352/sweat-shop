import type { Colourway, Fitting, Measurements, Size, SlotId, SweaterPattern } from "../types";
import { layable, slots, yarnsOf } from "../../../globe/lay";
import { publishedEarth } from "../../../globe/which";
import { type Construction, type Knitted, type Neck, knit, sizes, tension } from "./knit";

/**
 * An Earth jumper: the whole Earth in four yarns, its poles at the neck and
 * the hem, its equator level with the underarms. jumpers.whichlooklike.earth's,
 * brought here. See knit for the knitting, and globe/lay for the Earth laid on
 * it. Each design is a call to this with a yoke and a neck.
 *
 * Its sizes are published with Africa and Europe at the front and everything
 * on the map, as any design's are published with their charts: see
 * publishedEarth.
 */

const spindrift = (slot: string, name: string, code: string, hex: string): Colourway["shades"][number] => ({
  slot,
  name,
  code,
  hex,
  source: "library",
  wool: `jamieson-s-of-shetland-spindrift-${code}`,
});

const colourway = (id: string, name: string, shades: Colourway["shades"]): Colourway => ({
  id,
  wool: "jamieson-s-of-shetland-spindrift",
  name,
  brand: "Jamieson's of Shetland",
  yarn: "Spindrift",
  url: "https://www.jamiesonsofshetland.co.uk",
  ballMetres: 105,
  ballGrams: 25,
  shades,
});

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

export interface EarthJumper {
  id: string;
  name: string;
  story: string;
  construction: Construction;
  neck: Neck;
}

const half = (cm: number) => Math.round(cm * 2) / 2;

/**
 * An Earth jumper for one knitter, whole, from the cast-on: knitted for the
 * size's measurements at their tension as a published size is at the
 * pattern's, and the Earth laid on what that comes to - finer stitches draw a
 * finer coastline. It is one picture of the whole jumper, so the rest of one
 * part knitted can't be planned: it has no cutAfter.
 */
const fittingOf = (construction: Construction, neck: Neck): Fitting => ({
  plan: ({ finished, tension: own, from }) => {
    if (from) throw new Error("an Earth jumper can only be planned whole, from the cast-on");
    const { sections, checks, counts: c } = knit(finished, own, construction, neck);
    const [stitches, rounds] = [own.stitchesPer10cm / 10, own.roundsPer10cm / 10];
    const fits: Measurements = {
      chestCm: half(c.body / stitches),
      neckCm: half(c.neck / stitches),
      yokeDepthCm: half((c.neckRib + c.yokeRounds + 1) / rounds),
      bodyLengthCm: half((c.bodyRounds + 1) / rounds),
      upperArmCm: half(c.top / stitches),
      sleeveLengthCm: half(c.sleeveRounds / rounds),
      cuffCm: half(c.cuff / stitches),
    };
    return { sections, charts: [], checks, finished: fits, notes: ["The Earth is laid afresh on the jumper as it comes out at this tension, a stitch at a time: finer stitches draw a finer coastline."] };
  },
});

export const earthJumper = ({ id, name, story, construction, neck }: EarthJumper): SweaterPattern => {
  // Each size is worked out the first time anything asks for it, and kept.
  const knitted = new Map<string, Knitted>();
  const knittedOf = (size: (typeof sizes)[number]): Knitted => {
    let found = knitted.get(size.id);
    if (!found) knitted.set(size.id, (found = knit(size.finished, tension, construction, neck)));
    return found;
  };
  return {
    id,
    name,
    designer: "Sweat Shop, after whichlooklike.earth",
    story,
    credit: "The Earth, its seas, lands, ice and deserts to a third of a degree",
    pieces: [
      { id: "yoke", label: "Yoke" },
      { id: "body", label: "Body" },
      { id: "sleeve-right", label: "Right sleeve" },
      { id: "sleeve-left", label: "Left sleeve" },
    ],
    fitting: fittingOf(construction, neck),
    slots,
    slotRoles: {
      A: "the sea: the main colour",
      B: "land",
      C: "ice, and the ribbing where it meets the poles",
      D: "desert",
    },
    // A map, not a band: an ocean runs on for a hundred stitches and more, a float to be caught behind the work, and a round that crosses a desert and an ice cap is in all four.
    rules: { colours: 4, float: Infinity },
    tensions: { rib: { stitch: 0.9 } },
    stitchNotes: {
      m1: {
        abbreviation: "M1L",
        lean: "left",
        how: "Pick up the bar between the stitches from front to back with the left needle, and knit it through the back of the loop, in the colour the chart shows.",
      },
      pickUp: { how: "Insert the needle under both legs of the next stitch cast on at the underarm, wrap the yarn and draw a loop through." },
    },
    globe: { of: "earth", yoke: construction, maps: neck === "plain" ? `${construction}-plain` : construction },
    lay: ({ knitting }, size): (SlotId | 0)[] => {
      const fabric = layable(knitting, construction, size.id, size);
      const yarns = yarnsOf(fabric, publishedEarth);
      const out = new Array<SlotId | 0>(knitting.stitches.length).fill(0);
      fabric.ids.forEach((stitch, i) => (out[stitch] = slots[yarns[i]]));
      return out;
    },
    charts: [],
    colourways,
    sizes: sizes.map((size): Size => ({
      ...size,
      ...tension,
      needlesMm: 3.25,
      ribNeedlesMm: 2.75,
      get sections() {
        return knittedOf(size).sections;
      },
      get checks() {
        return knittedOf(size).checks;
      },
    })),
  };
};
