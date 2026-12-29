/**
 * What a design that is an Earth has and no other wants: the map, the laying
 * of it, and the page and the stage that turn it. Fetched for such a design
 * and not before - see useLaying - which is what this file is for.
 */
import OnItPage from "./OnItPage";

export { layableOf, asTwin } from "../../globe/relaid";
export { withEarth as lay } from "../../globe/laid";
export { withOwn } from "../../projects/lay";
export { default as Stage } from "./EarthStage";
export { default as LaidPage } from "./LaidPage";
export { default as TurnPage } from "./TurnPage";

/** What is on it, which is the knitter's to choose. */
export const more = [{ id: "on-it", label: "What's on it", Page: OnItPage }];
