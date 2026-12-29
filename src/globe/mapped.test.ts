import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { sweaterById, sweaters } from "../compiler/designs";
import { buildSweater } from "../compiler/engine/engine";
import { fit } from "../compiler/fit";
import hashes from "../library/maps/maps.json";
import { worksInto } from "../pattern/Stitch";
import type { Fabric } from "./fabric";
import { type Layable, layableOf } from "./laid";
import { mapIds, readMaps } from "./maps";

const fileOf = (name: string) => Uint8Array.from(readFileSync(`public/maps/${name}.bin`)).buffer;

/** An Earth jumper in a size, as something to lay a globe on. */
const jumper = (yoke: string, sizeId: string) => {
  const design = sweaterById(`earth-${yoke}`)!;
  const knitted = buildSweater(design, sizeId);
  const size = design.sizes.find((one) => one.id === sizeId)!;
  return { knitting: knitted.knitting, on: layableOf(design, sizeId, knitted, size, () => readMaps(fileOf(`${yoke}-${sizeId}`))) };
};
const known = new Map<string, ReturnType<typeof jumper>>();
const sized = (yoke: string, sizeId: string) => {
  const key = `${yoke} ${sizeId}`;
  if (!known.has(key)) known.set(key, jumper(yoke, sizeId));
  return known.get(key)!;
};
const medium = (yoke: string) => sized(yoke, "m");

/** The angle between the ways two stitches look, in degrees. */
const apart = ({ dir }: Fabric, i: number, j: number) => {
  const dot = dir[i * 3] * dir[j * 3] + dir[i * 3 + 1] * dir[j * 3 + 1] + dir[i * 3 + 2] * dir[j * 3 + 2];
  return (Math.acos(Math.min(1, dot)) * 180) / Math.PI;
};
const roundsOf = ({ round, rounds, edge }: Fabric) => {
  const within: number[][] = Array.from({ length: rounds }, () => []);
  round.forEach((r, i) => edge[i] < 0 && within[r].push(i));
  return within;
};

const hashOf = (what: string | Buffer) => createHash("sha256").update(what).digest("hex").slice(0, 12);

it("has maps of every jumper in every size, and none besides", () => {
  const sizes = sweaters.filter(({ globe }) => globe).flatMap(({ globe, sizes }) => sizes.map(({ id }) => `${globe!.maps}-${id}`));
  expect(sizes).toHaveLength(72);
  expect(readdirSync("public/maps").sort()).toEqual(sizes.map((name) => `${name}.bin`).sort());
  // Each is the file it is said to be, which is what a browser keeps it by.
  expect(Object.fromEntries(sizes.map((name) => [name, hashOf(readFileSync(`public/maps/${name}.bin`))]))).toEqual(hashes);
  // And the ones they were when they were made: a jumper laid by one is made again from its link by laying it again, so where a table changes it can't be.
  expect(hashOf(readFileSync("src/library/maps/maps.json"))).toBe("7088a6666b67");
  expect(() => readMaps(new ArrayBuffer(8))).toThrow();
});

describe.each(["raglan", "fitted", "round"].flatMap((yoke) => [yoke, `${yoke}-plain`]).flatMap((name) => ["k1", "k2", "k3", "k4"].map((size) => [name, size] as const)))("a child's jumper, %s in %s", (name, sizeId) => {
  const { knitting, on } = jumper(name, sizeId);
  const degrees = (radians: number) => (radians * 180) / Math.PI;

  it.each(mapIds)("is the same on both sides by the map of %s, and its yoke meets its body", (map) => {
    const fabric = on({ map })!;
    const { dir } = fabric;
    const within = roundsOf(fabric);
    const whole = (piece: string) => within.filter((round, r) => round.length > 0 && knitting.roundPieces[r] === piece && (knitting.roundKinds[r] ?? "round") === "round");
    // Each stitch looks the way of the one as far round the other way, in a mirror: whatever side the jumper it was measured on came to rest at.
    let worst = 0;
    for (const [piece, other] of [["yoke", "yoke"], ["body", "body"], ["sleeve-left", "sleeve-right"]]) {
      const theirs = whole(other);
      whole(piece).forEach((round, r) =>
        round.forEach((i, k) => {
          const j = theirs[r][round.length - 1 - k];
          const dot = dir[i * 3] * dir[j * 3] - dir[i * 3 + 1] * dir[j * 3 + 1] + dir[i * 3 + 2] * dir[j * 3 + 2];
          worst = Math.max(worst, degrees(Math.acos(Math.min(1, dot))));
        }),
      );
    }
    expect(worst).toBeLessThan(5);
    // From the last round of the yoke to the first of the body: no turn to one side, or every coast would step where they meet.
    const [last, first] = [whole("yoke").at(-1)!, whole("body")[0]];
    const at = new Map(last.map((i) => [fabric.ids[i], i]));
    const steps = first.flatMap((i) => {
      const j = at.get(worksInto(knitting.stitches[fabric.ids[i]])[0]);
      return j === undefined ? [] : [Math.asin(Math.max(-1, Math.min(1, (dir[j * 3] * dir[i * 3 + 1] - dir[j * 3 + 1] * dir[i * 3]) / (Math.hypot(dir[j * 3], dir[j * 3 + 1]) * Math.hypot(dir[i * 3], dir[i * 3 + 1])))))];
    });
    expect(steps.length).toBeGreaterThan(first.length / 2);
    expect(Math.abs(degrees(steps.reduce((sum, step) => sum + step, 0) / steps.length))).toBeLessThan(1);
  });
});

describe.each(["raglan", "fitted", "round"].flatMap((yoke) => [[yoke, "m"], [yoke, "k1"]] as const))("a jumper with a %s yoke, in %s", (yoke, sizeId) => {
  it.each(mapIds)("is laid by the map of %s with north at the neck, the front ahead and the south at every foot", (map) => {
    const { knitting, on } = sized(yoke, sizeId);
    const fabric = on({ map })!;
    const { dir, turn } = fabric;
    for (let i = 0; i < fabric.ids.length; i++) expect(Math.abs(Math.hypot(dir[i * 3], dir[i * 3 + 1], dir[i * 3 + 2]) - 1)).toBeLessThan(1e-3);
    const mean = (of: number[], k: number) => of.reduce((sum, i) => sum + dir[i * 3 + k], 0) / of.length;
    const within = roundsOf(fabric);
    const plain = (piece: string) => within.filter((round, r) => round.length > 0 && knitting.roundPieces[r] === piece && (knitting.roundKinds[r] ?? "round") === "round");
    expect(mean(plain("yoke")[0], 2)).toBeGreaterThan(0.5);
    expect(mean(within.flat().filter((i) => Math.abs(turn[i] - 0.5) < 0.03 && knitting.roundPieces[fabric.round[i]] === "yoke"), 0)).toBeGreaterThan(0.4);
    // The wearer's left, on both the body and the arm.
    for (const [piece, side] of [["sleeve-left", 1], ["sleeve-right", -1]] as const) expect(side * mean(plain(piece).flat(), 1)).toBeGreaterThan(0.2);
    for (const piece of ["body", "sleeve-left", "sleeve-right"]) expect(mean(plain(piece).at(-1)!, 2)).toBeLessThan(-0.95);
  });

  it.each(["shapes", "sizes"] as const)("has no edge under its arms by the map of %s, unless it is asked for", (map) => {
    const { knitting, on } = sized(yoke, sizeId);
    // The furthest any stitch of a sleeve's round looks from the next, across where the rounds begin as well, some way down the arm and above the ice.
    const jump = (fabric: Fabric) => {
      const sleeve = roundsOf(fabric).filter((round, r) => round.length > 0 && knitting.roundPieces[r] === "sleeve-left");
      return Math.max(...sleeve.slice(Math.round(sleeve.length * 0.31), Math.round(sleeve.length * 0.63)).flatMap((round) => round.map((i, k) => apart(fabric, i, round[(k + 1) % round.length]))));
    };
    expect(jump(on({ map })!)).toBeLessThan(6);
    expect(jump(on({ map, seam: true })!)).toBeGreaterThan(30);
  });
});

it.each(["raglan-plain", "round-plain", "fitted-plain"])("goes on evenly down the back of the neck, through its short rows: %s", (jumper) => {
  const design = sweaterById(`earth-${jumper}`)!;
  const knitted = buildSweater(design, "m");
  const on = layableOf(design, "m", knitted, design.sizes.find((one) => one.id === "m")!, () => readMaps(fileOf(`${jumper}-m`)));
  for (const map of mapIds) {
    const fabric = on({ map })!;
    // How far north each round is at the middle of the back, from the cast-on to below the short rows.
    const norths = Array.from({ length: 14 }, (_, r) => {
      const round = [...fabric.ids.keys()].filter((i) => fabric.round[i] === r);
      const back = round.reduce((best, i) => (Math.min(fabric.turn[i], 1 - fabric.turn[i]) < Math.min(fabric.turn[best], 1 - fabric.turn[best]) ? i : best));
      return (Math.asin(fabric.dir[back * 3 + 2]) * 180) / Math.PI;
    });
    norths.slice(1).forEach((north, r) => {
      // The short rows share the way from the whole round before them to the one after, and leave it no step.
      const short = knitted.knitting.roundKinds[r] !== undefined && knitted.knitting.roundKinds[r] !== "round";
      expect(Math.abs(north - norths[r]), `${map} at ${r + 1}`).toBeLessThan(short ? 1 : 5);
    });
  }
});

it("reads the same map at another tension: a stitch at the same place looks the same way", () => {
  const { knitting, on } = medium("raglan");
  const design = sweaterById("earth-raglan")!;
  const loose = { stitchesPer10cm: 22, roundsPer10cm: 26 };
  const other = fit({ design: design.id, sizeId: "m", tension: loose }).knitted;
  const theirs = layableOf(design, "m", other, loose, () => readMaps(fileOf("raglan-m")))({ map: "shapes" })!;
  const ours = on({ map: "shapes" })!;
  const halfway = (fabric: Fabric, pieces: string[]) => {
    const body = roundsOf(fabric).filter((round, r) => round.length > 0 && pieces[r] === "body");
    const round = body[Math.floor(body.length / 2)];
    return [0.1, 0.5, 0.8].map((t) => [0, 1, 2].map((k) => fabric.dir[round[Math.floor(t * round.length)] * 3 + k]));
  };
  halfway(theirs, other.knitting.roundPieces).forEach((look, at) => {
    const mine = halfway(ours, knitting.roundPieces)[at];
    expect(Math.hypot(...look.map((x, k) => x - mine[k]))).toBeLessThan(0.05);
  });
});

it("lays the same by sines that differ in the last place, and wants maps only for these", () => {
  const { on } = medium("raglan");
  const laid = on({ map: "sizes" })!;
  const design = sweaterById("earth-raglan")!;
  const knitted = buildSweater(design, "m");
  const names = ["sin", "cos", "asin", "acos", "atan2", "exp", "hypot"] as const;
  const kept = names.map((name) => Math[name] as (...of: number[]) => number);
  let calls = 0;
  names.forEach((name, i) => vi.spyOn(Math, name).mockImplementation((...of: number[]) => kept[i](...of) * (1 + ((calls++ % 3) - 1) * Number.EPSILON)));
  let without: Layable;
  try {
    const size = design.sizes.find((one) => one.id === "m")!;
    expect(layableOf(design, "m", knitted, size, () => readMaps(fileOf("raglan-m")))({ map: "sizes" })!.dir).toEqual(laid.dir);
    without = layableOf(design, "m", knitted, size);
  } finally {
    vi.restoreAllMocks();
  }
  expect(without({ map: "sizes" })).toBeUndefined();
  expect(without({})).toBeDefined();
});
