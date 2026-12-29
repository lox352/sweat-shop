/** What a design that is a sky has: the stars, the laying of them, and the pages and the stage that turn it. See ../laying, which is the Earth's. */
import type { Fabric } from "../../../globe/fabric";
import { embroider, metresOf } from "../../../globe/sky/embroider";
import type { Sky } from "../../../globe/sky/which";
import type { Tension } from "../../../pattern/design";
import type { Embroidered } from "../useEmbroidered";
import ConstellationsPage from "./ConstellationsPage";
import MilkyWayPage from "./MilkyWayPage";
import OverPage from "./OverPage";
import StarsPage from "./StarsPage";

export { layableOf, asTwin } from "../../../globe/relaid";
export { withSky as lay } from "../../../globe/sky/laid";
export { withOwn } from "../../../projects/lay";
export { default as LaidPage } from "./SkyLaidPage";
export { default as Stage } from "./SkyStage";
export { default as TurnPage } from "./SkyTurnPage";

/** The other way to turn it: to what was over somewhere, at some time. */
export const over = { id: "over", label: "Over a place, at a time", Page: OverPage };

/** What is in it, which is the knitter's to choose. */
export const more = [
  { id: "stars", label: "Stars", Page: StarsPage },
  { id: "milky-way", label: "The Milky Way", Page: MilkyWayPage },
  { id: "constellations", label: "Constellations", Page: ConstellationsPage },
];

/** Its constellations, as they would be embroidered on it. */
export const embroidered = (fabric: Fabric, sky: Sky, tension: Tension): Embroidered => {
  const embroidery = embroider(fabric, sky, tension);
  return { lines: embroidery.lines, figures: embroidery.figures, metres: metresOf(embroidery) };
};
