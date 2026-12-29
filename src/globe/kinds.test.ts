import { expect, it } from "vitest";
import { isGlobe, kinds, saidOf } from "./kinds";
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

it("knows the page of its tab where what has been chosen of it is", () => {
  const { sky, earth } = kinds;
  expect(sky.chosenOn(publishedSky)).toBeUndefined();
  expect(sky.chosenOn({ ...publishedSky, lat: 40 })).toBeUndefined();
  expect(sky.chosenOn({ ...publishedSky, stars: "yarn", faded: true })).toBe("stars");
  expect(sky.chosenOn({ ...publishedSky, faintest: 3 })).toBe("stars");
  expect(sky.chosenOn({ ...publishedSky, edge: 2 })).toBe("milky-way");
  expect(sky.chosenOn({ ...publishedSky, outside: true })).toBe("laid");
  expect(sky.chosenOn({ ...publishedSky, map: "chest", stars: "yarn" })).toBe("laid");
  expect(earth.chosenOn(publishedEarth)).toBeUndefined();
  expect(earth.chosenOn({ ...publishedEarth, two: !publishedEarth.two })).toBe("on-it");
});
