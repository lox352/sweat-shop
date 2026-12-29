import { describe, expect, it, vi } from "vitest";
import { sweaterById } from "../compiler/designs";
import { buildSweater } from "../compiler/engine/engine";
import type { SweaterStitches } from "../pattern/knitted";
import { crowdedRounds, paint } from "./dye";
import { HEIGHT, WIDTH } from "./cells";
import { Yarn, earthCells } from "./earth";
import type { Fabric } from "./fabric";
import { slots, yarnsOf } from "./lay";
import { layable } from "./layable";
import { placeUnder, rotationOf } from "./turn";
import { type Earth, publishedEarth } from "./which";

const tension = { stitchesPer10cm: 28, roundsPer10cm: 32 };
const laid = new Map<string, { knitted: SweaterStitches; fabric: Fabric }>();
/** A construction in a size, knitted, with the Earth ready to be laid on it. */
const jumper = (construction: string, size: string) => {
  const key = `${construction} ${size}`;
  let found = laid.get(key);
  if (!found) {
    const knitted = buildSweater(sweaterById(`earth-${construction}`)!, size);
    laid.set(key, (found = { knitted, fabric: layable(knitted.knitting, construction, size, tension) }));
  }
  return found;
};
const medium = (construction: string) => jumper(construction, "m");
const everything = { seaIce: true, newZealand: true };
const at = (cells: Uint8Array, lat: number, lon: number) => cells[Math.floor(((90 - lat) / 180) * HEIGHT) * WIDTH + Math.floor(((lon + 180) / 360) * WIDTH)];

describe("the Earth", () => {
  it("has its lands, its deserts and its ice where they are", () => {
    const cells = earthCells(everything);
    for (const [where, lat, lon, yarn] of [
      ["the middle of the Atlantic", 0, -30, Yarn.Sea],
      ["Germany", 50, 10, Yarn.Land],
      ["the Sahara", 23, 10, Yarn.Desert],
      ["inner Australia", -25, 132, Yarn.Desert],
      ["the Taymyr", 72, 100, Yarn.Ice],
      ["Antarctica", -80, 0, Yarn.Ice],
      ["the North Pole", 89, 0, Yarn.Ice],
      ["New Zealand", -44, 170.5, Yarn.Land],
    ] as const) expect(at(cells, lat, lon), where).toBe(yarn);
  });

  it("leaves off the sea ice, or New Zealand, and nothing else", () => {
    const all = earthCells(everything);
    const bare = earthCells({ seaIce: false, newZealand: true });
    const without = earthCells({ seaIce: true, newZealand: false });
    expect(at(bare, 89, 0)).toBe(Yarn.Sea);
    expect(at(without, -44, 170.5)).toBe(Yarn.Sea);
    let [melted, gone] = [0, 0];
    for (let i = 0; i < all.length; i++) {
      if (bare[i] !== all[i]) {
        expect([all[i], bare[i]]).toEqual([Yarn.Ice, Yarn.Sea]);
        melted++;
      }
      if (without[i] !== all[i]) gone++;
    }
    expect(melted).toBeGreaterThan(1000);
    expect(gone).toBeGreaterThan(100);
    expect(gone).toBeLessThan(600);
  });
});

describe("turning it", () => {
  it("puts the place asked for at the middle of the front, north up the jumper", () => {
    for (const [lat, lon] of [[10, 15], [-33, 151], [51.5, -0.1], [80, 179]]) {
      const m = rotationOf({ lat, lon, tilt: 0 });
      const front = placeUnder(m, [1, 0, 0]);
      expect(front.lat).toBeCloseTo(lat, 6);
      expect(front.lon).toBeCloseTo(lon, 6);
      // A little up the front is a little further north, on the same line of longitude.
      const above = placeUnder(m, [Math.cos(0.05), 0, Math.sin(0.05)]);
      expect(above.lat).toBeCloseTo(lat + (0.05 * 180) / Math.PI, 6);
      expect(above.lon).toBeCloseTo(lon, 6);
    }
  });

  it("leans north clockwise, as the front is looked at, by the tilt", () => {
    // The wearer's left is on the right of somebody looking at the front: turned a quarter clockwise, north is there.
    const m = rotationOf({ lat: 0, lon: 0, tilt: 90 });
    expect(placeUnder(m, [0, 1, 0]).lat).toBeCloseTo(90, 6);
  });
});

describe.each(["raglan", "fitted", "round"].flatMap((yoke) => [[yoke, "m"], [yoke, "k1"]] as const))("on a jumper with a %s yoke, in %s", (construction, size) => {
  const degrees = (z: number) => (Math.asin(z) * 180) / Math.PI;
  const latsOf = (piece: string) => {
    const { knitted, fabric } = jumper(construction, size);
    return [...fabric.ids.keys()].filter((i) => knitted.knitting.roundPieces[fabric.round[i]] === piece).map((i) => degrees(fabric.dir[i * 3 + 2]));
  };

  it("has the yoke in the north, the equator at the divide, and the South Pole at the hem and each cuff", () => {
    const yoke = latsOf("yoke");
    expect(Math.min(...yoke)).toBeGreaterThan(-3);
    expect(Math.max(...yoke)).toBeGreaterThan(60);
    for (const piece of ["body", "sleeve-right", "sleeve-left"]) {
      const lats = latsOf(piece);
      expect(Math.max(...lats), piece).toBeLessThan(0);
      expect(Math.min(...lats), piece).toBeLessThan(-85);
    }
  });

  it("keeps each column in step with the next, so no coast jogs from one stitch to the one beside it", () => {
    const { fabric } = jumper(construction, size);
    let worst = 0;
    for (let i = 1; i < fabric.ids.length; i++) {
      if (fabric.round[i] !== fabric.round[i - 1]) continue;
      worst = Math.max(worst, Math.abs(degrees(fabric.dir[i * 3 + 2]) - degrees(fabric.dir[i * 3 - 1])));
    }
    expect(worst).toBeLessThan(2);
  });

  it("knits each rib in one yarn: the poles' ice at the neck and the hem, and the ice round each cuff", () => {
    const { fabric } = jumper(construction, size);
    expect(fabric.edges).toEqual(["yoke", "body", "sleeve-right", "sleeve-left"]);
    const yarns = yarnsOf(fabric, publishedEarth);
    fabric.edges.forEach((_, e) => expect(new Set(yarns.filter((__, i) => fabric.edge[i] === e))).toEqual(new Set([Yarn.Ice])));
    // With the sea ice left off, the Arctic is mostly sea, and so is the neck.
    const bare = yarnsOf(fabric, { ...publishedEarth, seaIce: false });
    expect(new Set(bare.filter((_, i) => fabric.edge[i] === 0))).toEqual(new Set([Yarn.Sea]));
  });

  it("keeps to two yarns a round where it is asked to, the sea and the land left as they are", () => {
    const { fabric } = jumper(construction, size);
    const turns: Partial<Earth>[] = [{}, { lat: 30 }, { lat: 20, lon: 150, tilt: 30 }, { lat: 90, lon: 0 }];
    for (const turn of turns) {
      const free = yarnsOf(fabric, { ...publishedEarth, ...turn });
      const two = yarnsOf(fabric, { ...publishedEarth, ...turn, two: true });
      expect(crowdedRounds(fabric, free)).toBeGreaterThan(0);
      expect(crowdedRounds(fabric, two)).toBe(0);
      const wrong = [...free.keys()].filter((i) => {
        if (free[i] === Yarn.Sea || free[i] === Yarn.Land) return two[i] !== free[i];
        // The desert is land. Ice is ice, or land where a continent is level with it; and never striped, one stitch from the one it is worked into.
        if (free[i] === Yarn.Desert) return two[i] !== Yarn.Land;
        const j = fabric.below[i];
        return (two[i] !== Yarn.Ice && two[i] !== Yarn.Land) || (j >= 0 && free[j] === Yarn.Ice && fabric.edge[i] < 0 && fabric.edge[j] < 0 && two[i] !== two[j]);
      });
      expect(wrong).toEqual([]);
    }
  });

  it("is what the design is published in", () => {
    const { knitted, fabric } = jumper(construction, size);
    const yarns = yarnsOf(fabric, publishedEarth);
    expect([...fabric.ids].every((id, i) => knitted.stitches[id].slot === slots[yarns[i]])).toBe(true);
  });
});

it("draws the same Earth from a turn that differs in the last place", () => {
  // Every number of it off by a part in 2^52, and the noughts, which a sine that is a little out never quite is.
  const { fabric } = medium("raglan");
  const m = rotationOf(publishedEarth);
  const off = m.map((x, i) => x * (1 + (i % 2 ? 1 : -1) * Number.EPSILON) + (i % 3 ? 1 : -1) * Number.EPSILON) as typeof m;
  const cells = earthCells(everything);
  expect(paint(fabric, off, cells, false)).toEqual(paint(fabric, m, cells, false));
});

it("draws the same Earth from sines that differ in the last place", () => {
  // As another browser's do: every one of them off by a part in 2^52, one way or the other, while the jumper is laid out and the Earth laid on it.
  const { knitted, fabric } = medium("raglan");
  const turn: Earth = { ...publishedEarth, lat: 21.37, lon: -48.21, tilt: 12.6 };
  const yarns = yarnsOf(fabric, turn);
  const names = ["sin", "cos", "tan", "asin", "acos", "atan", "atan2", "exp", "log", "sinh", "tanh", "hypot"] as const;
  const kept = names.map((name) => Math[name] as (...of: number[]) => number);
  let calls = 0;
  names.forEach((name, i) => {
    vi.spyOn(Math, name).mockImplementation((...of: number[]) => kept[i](...of) * (1 + ((calls++ % 3) - 1) * Number.EPSILON));
  });
  try {
    // The knitting's own copy, so that nothing worked out for the other is used again.
    const other = layable({ ...knitted.knitting }, "raglan", "m", tension);
    expect(calls).toBeGreaterThan(1000);
    expect(other.dir).toEqual(fabric.dir);
    expect(yarnsOf(other, turn)).toEqual(yarns);
  } finally {
    vi.restoreAllMocks();
  }
});
