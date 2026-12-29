import { expect, it } from "vitest";
import { sweaterById } from "../compiler/designs";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { asEdition } from "../library/editions/own";
import type { SweaterStitches } from "../pattern/knitted";
import { crowdedOf } from "../reading/yardage";
import { crowdedRounds } from "./dye";
import { withEarth } from "./laid";
import { slots, yarnsOf } from "./lay";
import { asTwin, layableOf } from "./relaid";
import { type Earth, publishedEarth } from "./which";

const turned: Earth = { ...publishedEarth, lat: -20, lon: 135, tilt: 12, newZealand: false };

it.each([
  ["earth-raglan", "xs"],
  ["earth-fitted-plain", "m"],
  ["earth-round", "s"],
])("lays another Earth on %s in %s as if it had been designed with it, both ways up", async (id, size) => {
  const design = sweaterById(id)!;
  const named = async (knitted: SweaterStitches) => (await asEdition(knitted, id, size)).edition;
  const at = design.sizes.find((one) => one.id === size)!;
  const published = buildSweater(design, size);
  const up = bottomUp(published);
  const on = layableOf(design, size, published, at);
  const fabric = on({})!;
  // The Earth it has, laid on it again: the same knitting.
  expect(await named(withEarth(published, on, publishedEarth))).toBe(await named(published));
  // And with none of the beads it may have had, which were on its old picture.
  const beaded = { ...published, stitches: published.stitches.map((stitch, i) => (i % 1000 === 500 ? { ...stitch, bead: "4mm-gold" as const } : stitch)) };
  expect(await named(withEarth(beaded, on, publishedEarth))).toBe(await named(published));
  // And another: what the engine knits, where the design's own is that one.
  const other = {
    ...design,
    lay: () => {
      const out: (string | 0)[] = Array(published.stitches.length).fill(0);
      yarnsOf(fabric, turned).forEach((yarn, i) => (out[fabric.ids[i]] = slots[yarn]));
      return { slots: out };
    },
  };
  const built = buildSweater(other, size);
  const laid = withEarth(published, on, turned);
  expect(await named(laid)).toBe(await named(built));
  expect(await named(laid)).not.toBe(await named(published));
  // As many of its rounds are in three yarns or more as the page says, and none kept to two.
  const crowded = (knitted: SweaterStitches) => crowdedOf(knitted.stitches, knitted.rounds);
  expect(crowded(laid)).toBe(crowdedRounds(fabric, yarnsOf(fabric, turned)));
  expect(crowded(laid)).toBeGreaterThan(0);
  expect(crowded(withEarth(published, on, { ...turned, two: true }))).toBe(0);
  const builtUp = bottomUp(built);
  builtUp.twins!.from = await named(built);
  expect(await named(asTwin(up, laid, await named(laid)))).toBe(await named(builtUp));
}, 60000);
