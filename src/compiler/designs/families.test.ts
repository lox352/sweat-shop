import { describe, expect, it } from "vitest";
import type { FamilyOption } from "../../pattern/design";
import { trimIdOf } from "../../reading/palette";
import { families, sweaterById, sweaters } from ".";

/** Every way there is of choosing one of each option's choices. */
const everyWay = (options: FamilyOption[]): Record<string, string>[] =>
  options.reduce<Record<string, string>[]>((ways, option) => ways.flatMap((way) => option.choices.map((choice) => ({ ...way, [option.id]: choice.id }))), [{}]);

describe.each(families.map((family) => [family.name, family] as const))("the family %s", (_, family) => {
  it("is of designs the site knows, each in no other family", () => {
    for (const { id } of family.designs) {
      expect(sweaterById(id), id).toBeDefined();
      expect(families.filter((other) => other.designs.some((one) => one.id === id)), id).toEqual([family]);
    }
  });

  it("names each option once, and each choice of an option once", () => {
    const ids = family.options.map((option) => option.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const option of family.options) {
      const choices = option.choices.map((choice) => choice.id);
      expect(choices.length).toBeGreaterThan(1);
      expect(new Set(choices).size).toBe(choices.length);
    }
  });

  it("has one design for every way its options can be chosen, so a choice changed always goes to one", () => {
    const chosen = family.designs.map((one) => one.choices);
    for (const choices of chosen) expect(Object.keys(choices).sort()).toEqual(family.options.map((option) => option.id).sort());
    const ways = everyWay(family.options);
    expect(chosen).toHaveLength(ways.length);
    for (const way of ways) expect(chosen.filter((choices) => family.options.every((option) => choices[option.id] === way[option.id])), JSON.stringify(way)).toHaveLength(1);
  });

  it("opens as its first design, the first of them listed, whose choice of each option is that option's first", () => {
    const [first] = family.designs;
    for (const option of family.options) expect(first.choices[option.id]).toBe(option.choices[0].id);
    const listed = sweaters.map((sweater) => sweater.id).filter((id) => family.designs.some((one) => one.id === id));
    expect(listed[0]).toBe(first.id);
  });

  it("has the same sizes at the same tensions, and the same colourways with the same trims, in each design, so what a knitter has chosen goes with them from one to another", () => {
    const [first, ...rest] = family.designs.map((one) => sweaterById(one.id)!);
    // A size by what is chosen of it: which it is, and the tension a knitter's own is told from.
    const sizes = (design: typeof first) => design.sizes.map((size) => [size.id, size.label, size.stitchesPer10cm, size.roundsPer10cm]);
    // A colourway by what is chosen of it: which it is, and the trims it may be knitted with.
    const colourways = (design: typeof first) => design.colourways.map((colourway) => [colourway.id, (colourway.trims ?? []).map(trimIdOf)]);
    for (const design of rest) {
      expect(sizes(design), design.id).toEqual(sizes(first));
      expect(design.trim?.slot, design.id).toBe(first.trim?.slot);
      expect(colourways(design), design.id).toEqual(colourways(first));
    }
  });
});
