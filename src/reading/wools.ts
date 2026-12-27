import type { WoolRange } from "../pattern/yarns";

/** What a wool, its yarn and how thick that is are called, wherever they are named. */

/** The weights a yarn is spun in, from the finest, and what each is called here. */
const weightNames: Record<string, string> = {
  cobweb: "Cobweb",
  lace: "Lace",
  light_fingering: "Light fingering",
  fingering: "Jumper weight",
  sport: "Sport",
  DK: "Double knitting",
  aran: "Aran",
  chunky: "Chunky",
  weaving: "Weaving",
};
export const weights = Object.keys(weightNames);
export const weightName = (weight: string) => weightNames[weight] ?? weight;

/** What a yarn is called: its spinner, and which of theirs it is. */
export const yarnName = ({ spinner, range, weight }: Pick<WoolRange, "spinner" | "range" | "weight">) =>
  range ? `${spinner.replace(/ of Shetland$| Yarns?$/, "")} ${range}` : `Every ${weightName(weight).toLowerCase()} yarn`;

/** A wool by its name and number: "Yellow Ochre 230". One with no name is a colour of the knitter's own. */
export const woolName = ({ name, code }: { name?: string; code?: string }) => `${name ?? "Your own"}${code ? ` ${code}` : ""}`;
