import { describe, expect, it } from "vitest";
import type { FamilyOption } from "../../pattern/design";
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

  it("has the same sizes and the same colourways in each design, so what a knitter has chosen goes with them from one to another", () => {
    const [first, ...rest] = family.designs.map((one) => sweaterById(one.id)!);
    for (const design of rest) {
      expect(design.sizes.map((size) => [size.id, size.label]), design.id).toEqual(first.sizes.map((size) => [size.id, size.label]));
      expect(design.colourways.map((colourway) => colourway.id), design.id).toEqual(first.colourways.map((colourway) => colourway.id));
    }
  });
});
