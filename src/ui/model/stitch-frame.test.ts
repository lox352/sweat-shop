import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { buildSweater } from "../../compiler/engine/engine";
import { bottomUp } from "../../compiler/engine/bottom-up";
import { sweaterById } from "../../compiler/designs";
import { isFabric, worksInto } from "../../pattern/Stitch";
import type { SweaterStitches } from "../../pattern/knitted";
import { pose } from "../../physics/pose";
import { neighboursOf } from "./neighbours";
import { squareStitch } from "./stitch-frame";

type Triple = [number, number, number];

const squared = (across: Triple, up: Triple, turned?: boolean) => {
  const frame = { across: new THREE.Vector3(...across), up: new THREE.Vector3(...up), normal: new THREE.Vector3() };
  squareStitch(frame.across, frame.up, frame.normal, turned);
  return frame;
};

const expectNear = (vector: THREE.Vector3, expected: THREE.Vector3 | Triple) =>
  expect(vector.distanceTo(Array.isArray(expected) ? new THREE.Vector3(...expected) : expected)).toBeLessThan(1e-9);

describe("squaring a stitch", () => {
  // At the front of a sweater knitted from the top down (see physics/pose): the stitch before is to the wearer's right, at -x, and the knitting grows down from the neck.
  it("faces it out of the sweater, across crossed with up", () => {
    const { across, up, normal } = squared([-0.3, 0, 0], [0, -0.25, 0]);
    expectNear(across, [-1, 0, 0]);
    expectNear(up, [0, -1, 0]);
    expectNear(normal, [0, 0, 1]);
  });

  it("squares its up to its across", () => {
    const { across, up, normal } = squared([-1, 0, 0], [0.5, -1, 0]);
    expectNear(across, [-1, 0, 0]);
    expectNear(up, [0, -1, 0]);
    expectNear(normal, [0, 0, 1]);
  });

  it("turns one knitted the other way up half round, up and across reversed, still facing out", () => {
    const { across, up, normal } = squared([-0.3, 0, 0], [0, -0.25, 0], true);
    expectNear(across, [1, 0, 0]);
    expectNear(up, [0, 1, 0]);
    expectNear(normal, [0, 0, 1]);
  });

  it("turns any stitch so, facing out just the same, and turned, never mirrored", () => {
    // Stitches slanting every way, the same ones every time.
    let seed = 12345;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
    for (let k = 0; k < 100; k++) {
      const across: Triple = [next(), next(), next()];
      const up: Triple = [next(), next(), next()];
      const plain = squared(across, up);
      const turned = squared(across, up, true);
      expectNear(turned.across, plain.across.clone().negate());
      expectNear(turned.up, plain.up.clone().negate());
      expectNear(turned.normal, plain.normal);
      for (const frame of [plain, turned]) {
        expect(new THREE.Matrix4().makeBasis(frame.across, frame.up, frame.normal).determinant()).toBeCloseTo(1, 9);
      }
    }
  });
});

/*
 * What it is all for: every stitch's V pointing to the stitch it was worked
 * into, as a knitter's does, its point at the foot of its quad - the way its
 * up comes from (see stitch-quad). Each stitch is measured here as
 * StitchInstances measures it, against its neighbours where the sweater is
 * laid out. A sweater knitted from the bottom up is drawn as its twin from the
 * top down, each stitch where its twin is (see pattern/knitted's Twins), and
 * turned over.
 */
describe("which way the stitches of Hamefarin, size XS, point", () => {
  const td = buildSweater(sweaterById("hamefarin")!, "xs");
  const bu = bottomUp(td);
  const { drawn, pairs } = neighboursOf(td.stitches, td.knitting.rounds);
  const { positions } = pose(td.knitting);
  const at = (id: number) => new THREE.Vector3(positions[id * 3], positions[id * 3 + 1], positions[id * 3 + 2]);
  const between = (a: number, b: number, into: THREE.Vector3) => {
    if (a < 0 || b < 0) return false;
    into.subVectors(at(a), at(b));
    return into.lengthSq() > 1e-8;
  };

  /** Which way each drawn stitch's V points: back down its up, once squared. */
  const points = (turned: boolean) =>
    drawn.map((_, index) => {
      const [across, up, normal] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      if (!between(pairs[index * 4], pairs[index * 4 + 1], across)) across.set(1, 0, 0);
      if (!between(pairs[index * 4 + 2], pairs[index * 4 + 3], up)) up.set(0, -1, 0);
      squareStitch(across, up, normal, turned);
      return up.negate();
    });

  /**
   * Of the stitches of a knitting worked into others, how many there are, and
   * the share whose Vs point to the stitch they were worked into, each drawn
   * at the place `place` gives.
   */
  const pointing = (knitting: SweaterStitches, place: (k: number) => number, turned: boolean) => {
    const fabric = knitting.stitches.filter(isFabric);
    const index = new Map(fabric.map((stitch, k) => [stitch.id, k]));
    const vs = points(turned);
    let [towards, count] = [0, 0];
    fabric.forEach((stitch, k) => {
      const into = worksInto(stitch).filter((id) => index.has(id));
      if (into.length === 0) return;
      // Of what it works, the middle, as the chart anchors a decrease.
      const [here, there] = [place(k), place(index.get(into[Math.floor(into.length / 2)])!)];
      if (here < 0 || there < 0 || here === there) return;
      count++;
      if (vs[here].dot(at(drawn[there].id).sub(at(drawn[here].id))) > 0) towards++;
    });
    return { share: towards / count, count };
  };

  it("points each stitch knitted from the top down to the one it was worked into, up to the neck", () => {
    const { share, count } = pointing(td, (k) => k, false);
    expect(count).toBeGreaterThan(drawn.length * 0.9);
    expect(share).toBeGreaterThan(0.99);
  });

  it("points each stitch knitted from the bottom up to the one it was worked into, down to the cuff or the hem, turned", () => {
    const twins = bu.twins!.fabric;
    const turned = pointing(bu, (k) => twins[k], true);
    expect(turned.count).toBeGreaterThan(drawn.length * 0.9);
    expect(turned.share).toBeGreaterThan(0.99);
    // Not turned, nearly every one would point the other way, up to the neck.
    expect(pointing(bu, (k) => twins[k], false).share).toBeLessThan(0.01);
  });
});
