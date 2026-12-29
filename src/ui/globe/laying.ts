/**
 * What a design that is a globe has and no other wants: the map, the laying
 * of it, and the page and the stage that turn it. Fetched for such a design
 * and not before - see useLaying - which is what this file is for.
 */
export { layableOf, withEarth, withTwinsEarth } from "../../globe/laid";
export { withOwnEarth } from "../../projects/lay";
export { default as EarthStage } from "./EarthStage";
export { default as LaidPage } from "./LaidPage";
export { default as OnItPage } from "./OnItPage";
export { default as TurnPage } from "./TurnPage";
