import { expect, it } from "vitest";
import { stars } from "../../../globe/sky/catalogue";
import { type Sky, publishedSky } from "../../../globe/sky/which";
import { placeUnder, rotationOf } from "../../../globe/turn";
import { sweaterById } from "../../../library/catalogue";
import { paletteOf } from "../../../reading/palette";
import { drawnSky } from "./drawn";

const sweater = sweaterById("sky-raglan")!;
const palette = paletteOf(sweater.colourways[0]);

// By how bright each is, and its bead: Achernar is as bright as Betelgeuse.
const betelgeuse = stars.findIndex((one) => one.magnitude === 0.45 && one.bead === "4mm-copper");
const rigel = stars.findIndex((one) => one.magnitude === 0.18);

/** Where the globe has a star, looked at from the front: how far to the right, and how far up. */
const on = (sky: Sky, which: number) => {
  const [x, y, z] = drawnSky(palette, sky).points[which].dir;
  const m = rotationOf(sky);
  return { right: m[1] * x + m[4] * y + m[7] * z, up: m[2] * x + m[5] * y + m[8] * z };
};

it("has the stars the way round they are on the jumper: Betelgeuse up to the left and Rigel down to the right", () => {
  const [red, blue] = [on(publishedSky, betelgeuse), on(publishedSky, rigel)];
  expect(red.right).toBeLessThan(0);
  expect(red.up).toBeGreaterThan(0);
  expect(blue.right).toBeGreaterThan(0);
  expect(blue.up).toBeLessThan(0);
  // As a globe of the stars has them, the other way about.
  const outside: Sky = { ...publishedSky, lon: 83.8, outside: true };
  expect(on(outside, betelgeuse).right).toBeGreaterThan(0);
  expect(placeUnder(rotationOf(outside), [1, 0, 0]).lon).toBeCloseTo(83.8);
});
