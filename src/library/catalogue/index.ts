import type { Design, Family } from "../../pattern/design";
import file from "./catalogue.json";
import { type CatalogueFile, decodeCatalogue } from "./format";

/**
 * Every design the site knows about, without its knitting: all the site
 * reads of a design (see types' Design).
 *
 * Written from the designs' own files by `npm run editions`, so that a page carries no chart and nothing a pattern is worked out with.
 * A design's knitting comes from its editions (see editions/), fetched a size
 * at a time. Developing, the server writes both afresh from the designs as
 * they are in hand: see scripts/live-patterns.mjs.
 */
/** In the order the designs are listed in ../index.ts, which the file is written from. */
export const sweaters: Design[] = decodeCatalogue(file as unknown as CatalogueFile);

export const sweaterById = (id: string | undefined): Design | undefined => sweaters.find((sweater) => sweater.id === id);

/** The designs that are one jumper made different ways, each offered as one: see pattern/design's Family. */
export const families: Family[] = (file as unknown as CatalogueFile).families;

/** The family a design is one of, where it is one of any. */
export const familyOf = (id: string | undefined): Family | undefined => families.find((family) => family.designs.some((one) => one.id === id));

/**
 * The designs Home offers, in order: each of no family, and of each family
 * the first, where it comes among the designs - the family's one card.
 */
export const offered: Design[] = sweaters.filter((sweater) => {
  const family = familyOf(sweater.id);
  return !family || family.designs[0].id === sweater.id;
});

/** A design's choice of each of its family's options. */
export const choicesOf = (family: Family, id: string): Record<string, string> => family.designs.find((one) => one.id === id)?.choices ?? {};

/** The design of a family made with these choices, where one is. */
export const madeWith = (family: Family, choices: Record<string, string>): string | undefined =>
  family.designs.find((one) => family.options.every((option) => one.choices[option.id] === choices[option.id]))?.id;
