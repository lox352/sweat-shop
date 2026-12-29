/**
 * The beads a pattern can put on its stitches.
 *
 * A bead is not a yarn: it is slid onto a stitch as the stitch is knitted,
 * whatever yarn that is in, so it costs a round no colour and makes no float.
 * A design says which stitches have one (see Stitch.bead), by the names here;
 * what each looks like, and how to ask for it in a shop, are kept here for
 * all of them, as what a kind of stitch is called is in kinds.
 *
 * The sizes are three that go onto jumper weight wool: 6/0 and 8/0 seed
 * beads, as they are sold, and a round bead of four millimetres.
 */
const sizes = {
  "4mm": { size: "4mm round", mm: 4 },
  "6-0": { size: "6/0 seed", mm: 3.6 },
  "8-0": { size: "8/0 seed", mm: 2.8 },
} as const;

const tones = {
  "blue-white": { tone: "Blue-white", hex: "#bcd4ff" },
  white: { tone: "White", hex: "#f6f6f1" },
  gold: { tone: "Pale gold", hex: "#ffe1a1" },
  copper: { tone: "Copper", hex: "#ff9a55" },
} as const;

export type BeadSize = keyof typeof sizes;
export type BeadTone = keyof typeof tones;
export type BeadId = `${BeadSize}-${BeadTone}`;

export interface Bead {
  id: BeadId;
  /** As it is sold: "6/0 seed". */
  size: string;
  /** How far across it is, in millimetres. */
  mm: number;
  /** "Pale gold". */
  tone: string;
  hex: string;
}

/** Every bead, the largest first and in the order of their tones: the order a list of them is in. */
export const beads: Bead[] = (Object.keys(sizes) as BeadSize[]).flatMap((size) =>
  (Object.keys(tones) as BeadTone[]).map((tone): Bead => ({ id: `${size}-${tone}`, ...sizes[size], ...tones[tone] })),
);
const byId = new Map(beads.map((bead) => [bead.id, bead]));

export const beadOf = (id: BeadId): Bead => {
  const bead = byId.get(id);
  if (!bead) throw new Error(`there is no bead called ${id}`);
  return bead;
};

/** A bead in a sentence: "a pale gold 6/0 seed bead". */
export const beadSaid = (id: BeadId): string => {
  const { size, tone } = beadOf(id);
  return `a ${tone.toLowerCase()} ${size} bead`;
};

/** How to put one on. */
export const beadHow = "Slide the bead onto the stitch with a fine crochet hook, put the stitch back on the left needle, and work it.";

/** How many of each bead some stitches have, in the order of `beads`. */
export const beadsIn = (stitches: Iterable<{ bead?: BeadId }>): { bead: Bead; count: number }[] => {
  const counts = new Map<BeadId, number>();
  for (const { bead } of stitches) if (bead) counts.set(bead, (counts.get(bead) ?? 0) + 1);
  return beads.flatMap((bead) => (counts.has(bead.id) ? [{ bead, count: counts.get(bead.id)! }] : []));
};
