import { expect, it } from "vitest";
import { isGlobe, saidOf } from "./kinds";
import { publishedSky } from "./sky/which";
import { publishedEarth } from "./which";

it("takes back a globe only as its own kind keeps it", () => {
  expect(isGlobe(publishedEarth)).toBe(true);
  expect(isGlobe(publishedSky)).toBe(true);
  // An Earth with something of a sky's is neither, and nothing is to be said of it.
  expect(isGlobe({ ...publishedEarth, stars: 3 })).toBe(false);
  for (const no of [undefined, null, 3, "sky", [], {}]) expect(isGlobe(no)).toBe(false);
  expect(saidOf(publishedSky)).toBe("Orion at the front");
});
