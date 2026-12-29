import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { sweaterById as designById } from "../../compiler/designs";
import { bottomUp } from "../../compiler/engine/bottom-up";
import { buildSweater } from "../../compiler/engine/engine";
import { sweaterById } from "../../library/catalogue";
import { isFabric } from "../../pattern/Stitch";
import type { Globe } from "../../globe/kinds";
import { publishedSky } from "../../globe/sky/which";
import { onKnitting } from "../../reading/sewing";
import { type Embroidered, useEmbroidered } from "./useEmbroidered";
import { fetchLaying } from "./useLaying";

const size = { stitchesPer10cm: 28, roundsPer10cm: 32 };

/** What the page of a project is told, once it has been there a moment. */
const told = async (design: string, wanted: boolean, own?: Globe) => {
  const down = buildSweater(designById(design)!, "k1");
  let last: Embroidered | undefined;
  let draws = 0;
  const all = new Set<Embroidered | undefined>();
  const Page = () => {
    draws++;
    last = useEmbroidered(wanted, sweaterById(design)!, "k1", down, size, own && { ...own });
    all.add(last);
    return null;
  };
  const root = createRoot(document.createElement("div"));
  await act(async () => root.render(<Page />));
  await act(async () => {
    await fetchLaying(sweaterById(design)!.globe!.of);
    await new Promise((later) => setTimeout(later, 0));
  });
  // And as a project is written, with each stitch knitted: the same, and another object.
  for (let stitch = 0; stitch < 3; stitch++) {
    await act(async () => root.render(<Page />));
    await act(async () => new Promise((later) => setTimeout(later, 0)));
  }
  await act(async () => root.unmount());
  return { down, last, draws, all: all.size };
};

it("is a sky's constellations, worked out once and only where they are wanted, and on the same stitches from the bottom up", async () => {
  const { down, last, draws } = await told("sky-raglan", true);
  expect(last!.lines.length).toBeGreaterThan(500);
  expect(draws).toBeLessThan(7);
  expect((await told("sky-raglan", false)).last).toBeUndefined();
  // The Earth has none.
  expect((await told("earth-raglan", true)).last).toBeUndefined();

  // Turned over, each line is on its stitches' twins: the same beads at its ends.
  const up = bottomUp(down);
  const beaded = (knitting: typeof down) => {
    const ids = onKnitting(last!.lines, knitting);
    return ids.map((line) => [line[0], line[line.length - 1]].map((id) => knitting.stitches[id].bead));
  };
  expect(up.stitches.filter(isFabric).length).toBeGreaterThan(0);
  expect(beaded(up)).toEqual(beaded(down));
}, 60_000);

it("of a sky of its own is worked out once, however often the project is written", async () => {
  const { last, all } = await told("sky-raglan", true, { ...publishedSky, lon: 40 });
  expect(last!.lines.length).toBeGreaterThan(500);
  // Nothing, and then what it is: never nothing again, nor another of the same.
  expect(all).toBe(2);
}, 60_000);
