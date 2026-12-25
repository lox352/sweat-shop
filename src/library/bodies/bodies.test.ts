import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bodyParts, readBody } from "../../body/body";
import catalogue from "../catalogue/catalogue.json";
import bodies from "./bodies.json";
import { wearerOf } from "./index";

const read = (chest: string) => readFileSync(`public/bodies/${chest}.bin`);
const chests = Object.keys(bodies);

/** How far round a body's trunk is at a height, as a tape would go: over any hollow, not into it. */
const girthAt = ({ vertices, triangles, parts }: ReturnType<typeof readBody>, height: number): number => {
  const points: [number, number][] = [];
  for (let t = 0; t < triangles.length; t += 3) {
    const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
    if (corners.some((v) => parts[v] !== bodyParts.trunk)) continue;
    corners.forEach((v, k) => {
      const w = corners[(k + 1) % 3];
      const [a, b] = [vertices[v * 3 + 1] - height, vertices[w * 3 + 1] - height];
      if (a * b >= 0) return;
      const share = a / (a - b);
      points.push([0, 2].map((axis) => vertices[v * 3 + axis] + (vertices[w * 3 + axis] - vertices[v * 3 + axis]) * share) as [number, number]);
    });
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const side = (all: [number, number][]) => {
    const hull: [number, number][] = [];
    for (const point of all) {
      while (hull.length > 1) {
        const [a, b] = hull.slice(-2);
        if ((b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 0) break;
        hull.pop();
      }
      hull.push(point);
    }
    return hull.slice(0, -1);
  };
  const hull = [...side(points), ...side(points.reverse())];
  return hull.reduce((sum, [x, z], k) => sum + Math.hypot(hull[(k + 1) % hull.length][0] - x, hull[(k + 1) % hull.length][1] - z), 0);
};

describe("the people the sweaters are worn by", () => {
  it("are each there, and are what they are listed as", () => {
    expect(readdirSync("public/bodies").sort()).toEqual(chests.map((chest) => `${chest}.bin`).sort());
    for (const [chest, hash] of Object.entries(bodies)) expect(createHash("sha256").update(read(chest)).digest("hex").slice(0, 12), chest).toBe(hash);
  });

  for (const chest of chests) {
    it(`${chest} is a body of that chest, in the frame a sweater is in`, () => {
      const body = readBody(Uint8Array.from(read(chest)).buffer);
      expect(body.vertices.every(Number.isFinite)).toBe(true);
      expect(Math.max(...body.triangles)).toBeLessThan(body.vertices.length / 3);
      // The wearer's left is +x, the arms hang, and the waist is under the shoulders.
      expect(body.arms.left.shoulder[0]).toBeGreaterThan(0);
      expect(body.arms.right.shoulder[0]).toBeLessThan(0);
      for (const { shoulder, elbow, wrist } of Object.values(body.arms)) {
        expect(elbow[1]).toBeLessThan(shoulder[1]);
        expect(wrist[1]).toBeLessThan(elbow[1]);
      }
      expect(body.waist).toBeLessThan(body.arms.left.shoulder[1]);
      // The chest is the most round the trunk is between the armpits and half way to the waist.
      const armpit = body.arms.left.shoulder[1];
      let most = 0;
      for (let height = armpit - 4; height > (armpit + body.waist) / 2; height -= 0.5) most = Math.max(most, girthAt(body, height));
      expect(Math.abs(most - Number(chest)) / Number(chest)).toBeLessThan(0.06);
    });
  }

  it("fit every size on sale to within a few centimetres", () => {
    for (const { id, sizes } of (catalogue as unknown as { designs: { id: string; sizes: { id: string; toFitChestCm: number }[] }[] }).designs) {
      for (const size of sizes) expect(Math.abs(wearerOf(size) - size.toFitChestCm), `${id} ${size.id}`).toBeLessThanOrEqual(3);
    }
  });
});
