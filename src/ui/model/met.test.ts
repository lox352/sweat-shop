import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { stitchMet } from "./met";
import { chevronDepth } from "./stitch-quad";

/** Stitches laid flat, two across and two up, each 0.4 by 0.3, facing z: at these places, and turned about. */
const drawn = (...stitches: { at: [number, number, number]; about?: [number, number, number] }[]) => {
  const out = new Float32Array(stitches.length * 16);
  stitches.forEach(({ at, about = [0, 0, 0] }, index) =>
    new THREE.Matrix4()
      .compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...about)), new THREE.Vector3(0.4, 0.3, 1))
      .toArray(out, index * 16),
  );
  return out;
};
const looking = (matrices: Float32Array, x: number, y: number) => stitchMet(matrices, matrices.length / 16, [x, y, 10], [0, 0, -1]);

describe("the stitch met by a line of sight", () => {
  const fabric = drawn({ at: [0, 0, 0] }, { at: [0.4, 0, 0] }, { at: [0, 0.3, 0] }, { at: [0.4, 0.3, 0] });

  it("is the one at that place, and how far off", () => {
    expect(looking(fabric, 0, 0)).toEqual({ index: 0, distance: 10 });
    expect(looking(fabric, 0.4, -0.05)?.index).toBe(1);
    expect(looking(fabric, 0.4, 0.3)?.index).toBe(3);
    expect(looking(fabric, 0.7, 0)).toBeUndefined();
  });

  it("is told to the edge of its V: a stitch's point is in the one below it", () => {
    // Just under the line between two rounds: the point of the upper in the middle, the arms of the lower at the sides.
    const under = 0.15 - 0.3 * chevronDepth * 0.5;
    expect(looking(fabric, 0, under)?.index).toBe(2);
    expect(looking(fabric, 0.19, under)?.index).toBe(0);
  });

  it("is the nearest of those facing, never one from behind", () => {
    const layers = drawn({ at: [0, 0, 0] }, { at: [0, 0, 3] }, { at: [0, 0, 5], about: [0, Math.PI, 0] });
    expect(looking(layers, 0, 0)).toEqual({ index: 1, distance: 7 });
    expect(looking(drawn({ at: [0, 0, 5], about: [0, Math.PI, 0] }), 0, 0)).toBeUndefined();
    // Nor one behind whoever looks.
    expect(looking(drawn({ at: [0, 0, 12] }), 0, 0)).toBeUndefined();
  });

  it("is found on fabric at a slant", () => {
    const slanted = drawn({ at: [0, 0, 0], about: [0, 1, 0] });
    // Seen from the front it is only as wide as its slant leaves it.
    expect(looking(slanted, 0.19 * Math.cos(1), 0)?.index).toBe(0);
    expect(looking(slanted, 0.21 * Math.cos(1), 0)).toBeUndefined();
  });
});
