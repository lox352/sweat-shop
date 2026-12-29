import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { sweaterById, sweaters } from "../compiler/designs";
import { buildSweater } from "../compiler/engine/engine";
import { fit } from "../compiler/fit";
import hashes from "../library/maps/maps.json";
import { worksInto } from "../pattern/Stitch";
import type { Fabric } from "./fabric";
import { type Layable, layableOf } from "./relaid";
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
  // An Earth jumper and a sky one are the same jumper, and are laid by the same maps.
  const sizes = [...new Set(sweaters.filter(({ globe }) => globe).flatMap(({ globe, sizes }) => sizes.map(({ id }) => `${globe!.maps}-${id}`)))];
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

  it.each(["shapes", "sizes"] as const)("has an edge under its arms by the map of %s, but for one laid folded before that went", (map) => {
    const { knitting, on } = sized(yoke, sizeId);
    // The furthest any stitch of a sleeve's round looks from the next, across where the rounds begin as well, some way down the arm and above the ice.
    const jump = (fabric: Fabric) => {
      const sleeve = roundsOf(fabric).filter((round, r) => round.length > 0 && knitting.roundPieces[r] === "sleeve-left");
      return Math.max(...sleeve.slice(Math.round(sleeve.length * 0.31), Math.round(sleeve.length * 0.63)).flatMap((round) => round.map((i, k) => apart(fabric, i, round[(k + 1) % round.length]))));
    };
    expect(jump(on({ map })!)).toBeLessThan(6);
    expect(jump(on({ map, seam: true })!)).toBeGreaterThan(30);
  });

  it("keeps sizes with each place on it once, as nearly as a map can, and level at the divide", () => {
    const { knitting, on } = sized(yoke, sizeId);
    const roundCm = 10 / sweaterById(`earth-${yoke}`)!.sizes.find((one) => one.id === sizeId)!.roundsPer10cm;
    // How much of the globe each round's stitches have, above where the ice is drawn down to the hem and cuffs, against the least of any round.
    const spread = (fabric: Fabric) => {
      const plains = roundsOf(fabric);
      const shares = plains.flatMap((round, r) => {
        const piece = knitting.roundPieces[r];
        const its = knitting.roundPieces.flatMap((one, other) => (one === piece && plains[other].length > 0 ? [other] : []));
        const above = piece === "yoke" || r < its[its.length - 1] - 15 / roundCm;
        if (!above || round.length === 0 || (knitting.roundKinds[r] ?? "round") !== "round") return [];
        const of = round.flatMap((i, k) => {
          const next = round[(k + 1) % round.length];
          const across = Math.abs(fabric.turn[next] - fabric.turn[i]);
          const below = fabric.below[i];
          // Not across where the rounds begin, nor from one side of an underarm to the other.
          return below < 0 || across > 0.03 ? [] : [across * Math.abs(fabric.dir[below * 3 + 2] - fabric.dir[i * 3 + 2])];
        });
        return of.length > round.length / 2 ? [of.reduce((a, b) => a + b, 0) / of.length] : [];
      });
      shares.sort((a, b) => a - b);
      return shares[Math.floor(shares.length * 0.95)] / shares[Math.floor(shares.length * 0.05)];
    };
    const fabric = on({ map: "sizes", once: true })!;
    expect(spread(fabric)).toBeLessThan(1.65);
    // By the published map it is more: seen on a medium, as there is little of a child's body above the ice's reach.
    if (sizeId === "m") expect(spread(on({})!)).toBeGreaterThan(1.8);
    // North at the neck, the south at every foot, and all three pieces from the one latitude.
    const north = (round: number[]) => round.reduce((sum, i) => sum + (Math.asin(fabric.dir[i * 3 + 2]) * 180) / Math.PI, 0) / round.length;
    const plain = (piece: string) => roundsOf(fabric).filter((round, r) => round.length > 0 && knitting.roundPieces[r] === piece);
    const divide = north(plain("yoke").at(-1)!);
    expect(north(plain("yoke")[0])).toBeGreaterThan(60);
    for (const piece of ["body", "sleeve-left", "sleeve-right"]) {
      expect(Math.abs(north(plain(piece)[0]) - divide)).toBeLessThan(2);
      expect(north(plain(piece).at(-1)!)).toBeLessThan(-75);
    }
    // And the longitudes are the published jumper's, which are cut down the sides.
    expect(fabric.turn).toEqual(on({})!.turn);
  });
});

it.each(["raglan-plain", "round-plain", "fitted-plain"])("goes on evenly down the back of the neck, through its short rows: %s", (jumper) => {
  const design = sweaterById(`earth-${jumper}`)!;
  const knitted = buildSweater(design, "m");
  const on = layableOf(design, "m", knitted, design.sizes.find((one) => one.id === "m")!, () => readMaps(fileOf(`${jumper}-m`)));
  for (const how of [...mapIds.map((map) => ({ map })), { map: "sizes" as const, once: true as const }]) {
    const fabric = on(how)!;
    // How far north each round is at the middle of the back, from the cast-on to below the short rows.
    const norths = Array.from({ length: 14 }, (_, r) => {
      const round = [...fabric.ids.keys()].filter((i) => fabric.round[i] === r);
      const back = round.reduce((best, i) => (Math.min(fabric.turn[i], 1 - fabric.turn[i]) < Math.min(fabric.turn[best], 1 - fabric.turn[best]) ? i : best));
      return (Math.asin(fabric.dir[back * 3 + 2]) * 180) / Math.PI;
    });
    norths.slice(1).forEach((north, r) => {
      // The short rows share the way from the whole round before them to the one after, and leave it no step.
      const short = knitted.knitting.roundKinds[r] !== undefined && knitted.knitting.roundKinds[r] !== "round";
      expect(Math.abs(north - norths[r]), `${JSON.stringify(how)} at ${r + 1}`).toBeLessThan(short ? 1 : 5);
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
  const once = on({ map: "sizes", once: true })!;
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
    expect(without({ map: "sizes", once: true })!.dir).toEqual(once.dir);
  } finally {
    vi.restoreAllMocks();
  }
  expect(without({ map: "sizes" })).toBeUndefined();
  expect(without({})).toBeDefined();
});

/*
 * Sizes kept with each place once is worked out as it is wanted, and is what
 * a jumper laid so is made again by. Where these change so does every one of
 * them, and none that was shared can be made again.
 */
it("lays sizes kept with each place once as it did when these were written", () => {
  const jumpers = ["raglan", "fitted", "round"].flatMap((yoke) => [yoke, `${yoke}-plain`]);
  const laid = Object.fromEntries(jumpers.map((name) => [name, ["k1", "m"].map((size) => hashOf(Buffer.from(sized(name, size).on({ map: "sizes", once: true })!.dir.buffer)))]));
  expect(laid).toEqual({
    raglan: ["8ec7de182d2c", "dbe6e2a76dd6"],
    "raglan-plain": ["233aeddd2e51", "aeff17df0b78"],
    fitted: ["6bc93bbdd3da", "368aa210bf6f"],
    "fitted-plain": ["9586967b9c01", "0697b3d5e722"],
    round: ["affc52aacdf8", "4c612ae124a2"],
    "round-plain": ["7b92715e61a4", "b8ed94f9cbe8"],
  });
});
