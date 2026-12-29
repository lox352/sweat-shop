import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readBody } from "../../body/body";
import { sweaters } from "../../compiler/designs/index";
import { fit } from "../../compiler/fit";
import { cmPerUnit } from "../../constants";
import { columnsOf } from "../../physics/columns";
import { type Touch, distanceAt, touchOf } from "../../physics/touch";
import type { SizeAbout } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import { isFabric, worksInto } from "../../pattern/Stitch";
import { atTension } from "../../reading/tension";
import { lay } from "../../worn/lay";
import { readWorn } from "../../worn/worn";
import { wearerOf } from "../bodies";
import { currentEdition } from "../editions";
import { type EditionFile, decodeEdition } from "../editions/format";
import shapes from "./shapes.json";
// @ts-expect-error a script, with no types of its own
import { physicsFiles } from "../../../scripts/shapes.mjs";

const recorded = shapes as Record<string, string>;
const shapeOf = (key: string) => readWorn(Uint8Array.from(readFileSync(`public/shapes/${recorded[key]}.bin`)).buffer);

/** Everybody's skin, each worked out once. */
const skins = new Map<number, Touch>();
const skinOf = (chest: number): Touch => {
  const skin = skins.get(chest) ?? touchOf(readBody(Uint8Array.from(readFileSync(`public/bodies/${chest}.bin`)).buffer));
  skins.set(chest, skin);
  return skin;
};

/** The sizes that are settled. */
const recordedOf = (designs: typeof sweaters) => designs.flatMap((sweater) => sweater.sizes.map((size) => ({ size, key: `${sweater.id}--${size.id}` }))).filter(({ key }) => recorded[key]);

/** Every edition frozen, by its size: those a size has moved on from too, which somebody may be knitting. */
const editions = new Map<string, string[]>();
for (const file of readdirSync("public/editions")) {
  const [design, size, edition] = file.replace(/\.json$/, "").split("--");
  const key = `${design}--${size}`;
  editions.set(key, [...(editions.get(key) ?? []), edition]);
}

/**
 * How far in from the skin a yoke's stitches may be, in centimetres, and what
 * share of them may be more than half of one in. None, but for a round yoke
 * with no rib to its neck, which is drawn tight across the shoulder blades of
 * the two largest wearers: one stitch in a hundred on the largest, up to 7mm
 * inside the skin itself, and one in five hundred on the next. Hardly any of
 * it shows, the skin under the knitting being drawn half a centimetre in. The
 * sky's jumpers are the Earth's, in other yarns.
 */
const pressedIn = (key: string): { depth: number; share: number } =>
  ({ "earth-round-plain--3xl": { depth: 0.75, share: 0.003 }, "earth-round-plain--4xl": { depth: 0.85, share: 0.012 } })[key.replace(/^sky/, "earth")] ?? { depth: 0.5, share: 0 };

describe("the shapes the sweaters are worn in", () => {
  // Not that every size has one: a new design is drawn laid out until it is settled, on main (see scripts/plan-shapes.mjs, which says which want it).
  it("are each some size's, and every size's that is settled is there", () => {
    expect(recordedOf(sweaters).length).toBeGreaterThan(0);
    expect(readdirSync("public/shapes").sort()).toEqual([...new Set(Object.values(recorded))].map((name) => `${name}.bin`).sort());
  });

  it("are named by everything the settling runs on", () => {
    // Not the bench's tape, nor how a fabric is told apart, nor how a knitting is laid on a shape there is.
    const beside = ["src/physics/gauge.ts", "src/physics/topology.ts", "src/physics/test-body.ts", "src/worn/lay.ts", "src/worn/skin.ts", "src/worn/spiral.ts", "src/worn/worn.ts"];
    const all = ["src/body", "src/physics", "src/worn"].flatMap((dir) => readdirSync(dir).map((name) => `${dir}/${name}`));
    for (const path of all.filter((path) => !path.includes(".test.") && !beside.includes(path))) expect(physicsFiles, `scripts/shapes.mjs does not name ${path}`).toContain(path);
    for (const path of physicsFiles as string[]) expect(existsSync(path), path).toBe(true);
  });

  for (const { key, size } of recordedOf(sweaters)) {
    // A sweater from the bottom up is drawn as the one it was turned over from, which is an edition too.
    const files = (editions.get(key) ?? []).map((edition) => JSON.parse(readFileSync(`public/editions/${key}--${edition}.json`, "utf8")) as EditionFile);
    it(`${key} is sweater-shaped, whichever edition is laid on it`, () => {
      const worn = shapeOf(key);
      const [design] = key.split("--");
      for (const file of files) {
        const built = decodeEdition(file);
        if (built.bottomUp) continue;
        sweaterShaped(built, size, lay(built.knitting, size, worn), file.edition === currentEdition(design, size.id), pressedIn(key));
      }
    }, 30_000);
  }

  // Recalculated for a knitter whose rounds are tall, a pattern with pictures in its yoke has a deeper one than its shape's: by 4.5cm, and by 6.5cm.
  for (const [design, stitchesPer10cm, roundsPer10cm] of [["feline-raglan", 27, 27], ["paul-klee", 19, 24]] as const) {
    it(`have ${design}'s yoke lie over the skin where it comes out deeper, and no hole under the arms`, () => {
      const size = sweaters.find(({ id }) => id === design)!.sizes.find(({ id }) => id === "l")!;
      const tension = { stitchesPer10cm, roundsPer10cm };
      const { knitted, finished } = fit({ design, sizeId: "l", tension });
      expect(finished.yokeDepthCm).toBeGreaterThan(size.finished.yokeDepthCm + 4);
      const positions = lay(knitted.knitting, tension, shapeOf(`${design}--l`));
      const { trunk, arms } = skinOf(wearerOf(size));
      const pieceOf = new Map(knitted.rounds.flatMap((round, index) => round.map((id) => [id, knitted.roundPieces[index]] as const)));
      const place = (id: number) => [positions[id * 3], positions[id * 3 + 1], positions[id * 3 + 2]] as const;
      let [deepest, widest] = [0, 0];
      for (const stitch of knitted.stitches.filter(isFabric)) {
        const at = place(stitch.id);
        if (pieceOf.get(stitch.id) !== "yoke") for (const below of worksInto(stitch)) widest = Math.max(widest, Math.hypot(...place(below).map((value, axis) => value - at[axis])));
        else deepest = Math.min(deepest, distanceAt(trunk, ...at), distanceAt(arms, ...at));
      }
      expect(deepest).toBeGreaterThan(-0.3);
      // At the corners of an armhole, where the shape's own are nearly 2cm apart.
      expect(widest).toBeLessThan(2.5);
    }, 60_000);
  }

  it("have a sweater that comes out far too big hang between its sleeves, not through them", () => {
    const [design, size] = ["wool-week-strips-once-oldest", "l"];
    const key = `${design}--${size}`;
    const about = sweaters.find(({ id }) => id === design)!.sizes.find(({ id }) => id === size)!;
    const built = decodeEdition(JSON.parse(readFileSync(`public/editions/${key}--${currentEdition(design, size)}.json`, "utf8")) as EditionFile);
    const loose = { stitchesPer10cm: about.stitchesPer10cm / 1.35, roundsPer10cm: about.roundsPer10cm / 1.35 };
    const positions = lay(atTension(built, loose).knitting, loose, shapeOf(key));
    const reach = (piece: string) =>
      built.rounds.flatMap((round, index) => (built.roundPieces[index] === piece ? round.filter((id) => isFabric(built.stitches[id])) : [])).map((id) => ({ x: positions[id * 3], height: Math.round(positions[id * 3 + 1]) }));
    const sleeve = new Map<number, number>();
    for (const { x, height } of reach("sleeve-left")) sleeve.set(height, Math.min(sleeve.get(height) ?? Infinity, x));
    const through = reach("body").map(({ x, height }) => x - (sleeve.get(height) ?? Infinity));
    expect(Math.max(...through.slice(through.length >> 2))).toBeLessThan(3);
  });
});

const sweaterShaped = (built: SweaterStitches, size: SizeAbout, positions: Float32Array, current: boolean, pressed: ReturnType<typeof pressedIn>) => {
  expect(positions.every(Number.isFinite)).toBe(true);
  const fabric = (round: number[]) => round.filter((id) => isFabric(built.stitches[id]));
  const mean = (ids: number[], axis: number) => ids.reduce((sum, id) => sum + positions[id * 3 + axis], 0) / ids.length;
  const piece = (name: string) => built.rounds.filter((_, index) => built.roundPieces[index] === name).map(fabric);
  const [yoke, body, left, right] = ["yoke", "body", "sleeve-left", "sleeve-right"].map(piece);
  // The neck at the top and about the middle, the body under it, and a sleeve to each side.
  expect(mean(yoke[0], 1)).toBeGreaterThan(mean(yoke.flat(), 1));
  expect(Math.abs(mean(yoke[0], 0))).toBeLessThan(0.5);
  expect(mean(body.flat(), 1)).toBeLessThan(mean(yoke.flat(), 1));
  expect(mean(left.flat(), 0)).toBeGreaterThan(0);
  expect(mean(right.flat(), 0)).toBeLessThan(0);
  if (!current) return;
  // The front of the neck is at the front: it has not gone round the wearer.
  const front = yoke[0][yoke[0].length >> 1];
  expect(Math.abs((Math.atan2(positions[front * 3], positions[front * 3 + 2]) * 180) / Math.PI)).toBeLessThan(15);
  // The hem hangs level, but for what the hips and the belly lift, which is more on somebody bigger: and as high at one side as at the other.
  const hem = body[body.length - 1];
  const heights = hem.map((id) => positions[id * 3 + 1]);
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(size.toFitChestCm * 0.06);
  const side = (way: number) => mean(hem.filter((id) => positions[id * 3] * way > 0), 1);
  expect(Math.abs(side(1) - side(-1))).toBeLessThan(0.5);
  // It is knitted in a spiral: a round of any piece ends level with the beginning of the next, not of its own. Off, and its shape may not be an even one: see worn/spiral.
  const worked = built.knitting.rounds.map((round, index) => ({ ids: fabric(round), piece: built.knitting.roundPieces[index], kind: built.knitting.roundKinds[index] ?? "round" }));
  for (const name of ["yoke", "body", "sleeve-left", "sleeve-right"]) {
    const rounds = worked.filter(({ piece, kind }) => piece === name && kind === "round").map(({ ids }) => ids);
    // Away from the edges, which are closed up level.
    const off = rounds.slice(8, -8).map((ids, index) => {
      const next = rounds[index + 9][0];
      const [down, end] = [ids[0], ids[ids.length - 1]].map((id) => [0, 1, 2].map((axis) => positions[id * 3 + axis] - positions[next * 3 + axis]));
      return Math.abs(down.reduce((sum, value, axis) => sum + value * end[axis], 0) / down.reduce((sum, value) => sum + value * value, 0));
    });
    // In rounds. A sleeve's join is in the folds under the arm, where some are pressed together, so as a rule and not in every one.
    expect(off.sort((a, b) => a - b)[off.length >> 1], `${name}'s join`).toBeLessThan(0.15);
  }
  // And its edges are level where they close, wherever that is: a piece that ends on part of a round closes there. Down its columns: a cuff hangs at an angle.
  const above = columnsOf(built.stitches);
  const between = (from: number, to: number) => [0, 1, 2].map((axis) => positions[to * 3 + axis] - positions[from * 3 + axis]);
  for (const name of ["yoke", "body", "sleeve-left", "sleeve-right"]) {
    const rounds = worked.filter(({ piece }) => piece === name);
    const count = (name === "yoke" ? rounds : [...rounds].reverse()).find(({ kind }) => kind === "round")!.ids.length;
    const ids = rounds.flatMap((round) => round.ids);
    const edge = name === "yoke" ? ids.slice(0, count) : ids.slice(-count);
    const down = above[edge[0]] >= 0 ? between(above[edge[0]], edge[0]) : [0, -1, 0];
    const step = between(edge[count - 1], edge[0]).reduce((sum, value, axis) => sum + value * down[axis], 0) / Math.hypot(...down);
    expect(Math.abs(step) / (built.roundHeight * cmPerUnit(size)), `${name}'s edge, in rounds`).toBeLessThan(0.5);
  }
  // The yoke is on the outside of whoever wears it: no skin shows through the yoke.
  const { whole } = skinOf(wearerOf(size));
  const clear = yoke.flat().map((id) => distanceAt(whole, positions[id * 3], positions[id * 3 + 1], positions[id * 3 + 2]));
  expect(clear.reduce((least, value) => Math.min(least, value))).toBeGreaterThan(-pressed.depth);
  expect(clear.filter((value) => value <= -0.5).length / clear.length).toBeLessThanOrEqual(pressed.share);
  // The wool lies over the shoulders, and is not pulled over them: each stitch of the yoke is about as tall as it was knitted, all but where it comes over the point of one.
  const tall = yoke.flat().filter((id) => above[id] >= 0).map((id) => Math.hypot(...[0, 1, 2].map((axis) => positions[id * 3 + axis] - positions[above[id] * 3 + axis])) / ((built.stitches[id].rise ?? built.roundHeight) * cmPerUnit(size)));
  expect(tall.reduce((sum, value) => sum + value, 0) / tall.length).toBeLessThan(1.1);
  // And stitches are the size they are knitted: along the body's rounds, in the middle of it, as wide as their tension.
  const middle = body[body.length >> 1];
  const gap = middle.slice(1).reduce((sum, id, k) => sum + Math.hypot(...[0, 1, 2].map((axis) => positions[id * 3 + axis] - positions[middle[k] * 3 + axis])), 0) / (middle.length - 1);
  expect(gap / (2 * cmPerUnit(size))).toBeGreaterThan(0.8);
  expect(gap / (2 * cmPerUnit(size))).toBeLessThan(1.12);
};
