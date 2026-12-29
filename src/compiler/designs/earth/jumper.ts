import type { Colourway, Fitting, Measurements, Size, SweaterPattern } from "../types";
import { type Construction, type Knitted, type Neck, knit, sizes, tension } from "./knit";

/**
 * A jumper with a globe on it: one garment, knitted by knit in a yoke, a neck
 * and a size, and whatever globe is laid on the whole of it once it is
 * knitted. The Earth's jumpers are these (see design), and the sky's (see
 * ../sky).
 */

export const spindrift = (slot: string, name: string, code: string, hex: string): Colourway["shades"][number] => ({
  slot,
  name,
  code,
  hex,
  source: "library",
  wool: `jamieson-s-of-shetland-spindrift-${code}`,
});

export const colourway = (id: string, name: string, shades: Colourway["shades"]): Colourway => ({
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

/** One of these jumpers: its words, and its yoke and neck. */
export interface JumperWords {
  id: string;
  name: string;
  story: string;
  construction: Construction;
  neck: Neck;
}

/** What a globe says of itself, for a jumper that has it on. */
export interface Globe extends Pick<SweaterPattern, "designer" | "credit" | "slots" | "slotRoles" | "spareSlots" | "rules" | "colourways"> {
  of: NonNullable<SweaterPattern["globe"]>["of"];
  /** What is said of a jumper planned at a knitter's own tension. */
  afresh: string;
  /** Laid on a jumper of a yoke and a size. */
  lay: (construction: Construction, ...on: Parameters<NonNullable<SweaterPattern["lay"]>>) => ReturnType<NonNullable<SweaterPattern["lay"]>>;
}

const half = (cm: number) => Math.round(cm * 2) / 2;

/**
 * A globe's jumper for one knitter, whole, from the cast-on: knitted for the
 * size's measurements at their tension as a published size is at the
 * pattern's, and the globe laid on what that comes to. It is one picture of
 * the whole jumper, so the rest of one part knitted can't be planned: it has
 * no cutAfter.
 */
const fittingOf = (construction: Construction, neck: Neck, afresh: string): Fitting => ({
  plan: ({ finished, tension: own, from }) => {
    if (from) throw new Error("a globe's jumper can only be planned whole, from the cast-on");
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
    return { sections, charts: [], checks, finished: fits, notes: [afresh] };
  },
});

export const globeJumper = ({ of, afresh, lay, ...globe }: Globe, { id, name, story, construction, neck }: JumperWords): SweaterPattern => {
  // Each size is worked out the first time anything asks for it, and kept.
  const knitted = new Map<string, Knitted>();
  const knittedOf = (size: (typeof sizes)[number]): Knitted => {
    let found = knitted.get(size.id);
    if (!found) knitted.set(size.id, (found = knit(size.finished, tension, construction, neck)));
    return found;
  };
  return {
    ...globe,
    id,
    name,
    story,
    pieces: [
      { id: "yoke", label: "Yoke" },
      { id: "body", label: "Body" },
      { id: "sleeve-right", label: "Right sleeve" },
      { id: "sleeve-left", label: "Left sleeve" },
    ],
    fitting: fittingOf(construction, neck, afresh),
    tensions: { rib: { stitch: 0.9 } },
    stitchNotes: {
      m1: {
        abbreviation: "M1L",
        lean: "left",
        how: "Pick up the bar between the stitches from front to back with the left needle, and knit it through the back of the loop, in the colour the chart shows.",
      },
      pickUp: { how: "Insert the needle under both legs of the next stitch cast on at the underarm, wrap the yarn and draw a loop through." },
    },
    globe: { of, yoke: construction, maps: neck === "plain" ? `${construction}-plain` : construction },
    lay: (knitted, size) => lay(construction, knitted, size),
    charts: [],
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
