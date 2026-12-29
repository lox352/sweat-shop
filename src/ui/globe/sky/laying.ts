/** What a design that is a sky has: the stars, the laying of them, and the pages and the stage that turn it. See ../laying, which is the Earth's. */
import MilkyWayPage from "./MilkyWayPage";
import StarsPage from "./StarsPage";

export { layableOf, asTwin } from "../../../globe/relaid";
export { withSky as lay } from "../../../globe/sky/laid";
export { withOwn } from "../../../projects/lay";
export { default as LaidPage } from "./SkyLaidPage";
export { default as Stage } from "./SkyStage";
export { default as TurnPage } from "./SkyTurnPage";

/** What is in it, which is the knitter's to choose. */
export const more = [
  { id: "stars", label: "Stars", Page: StarsPage },
  { id: "milky-way", label: "The Milky Way", Page: MilkyWayPage },
];
