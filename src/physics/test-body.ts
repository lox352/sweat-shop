import { type Arm, type Body, type Point, bodyParts } from "../body/body";

/**
 * Somebody small and simple enough for the test sweater to fit (see
 * compiler/engine/test-sweater, whose yoke is six rounds deep), for the
 * tests: a neck, shoulders that slope away to a round trunk, and two straight
 * arms, each turned as if on a lathe.
 */

/** A closed solid of revolution about a line from `from`, going `along` it: how far down it and how wide it is at each change of its slope. A ring every centimetre, as close as a real body's vertices are: which part a place is of goes by the nearest (see touch). */
const turned = (from: Point, along: Point, turns: [number, number][], around: number) => {
  const rings = turns.flatMap(([down, radius], index): [number, number][] => {
    const next = turns[index + 1];
    if (!next) return [[down, radius]];
    const count = Math.ceil(next[0] - down);
    return Array.from({ length: count }, (_, k) => [down + ((next[0] - down) * k) / count, radius + ((next[1] - radius) * k) / count]);
  });
  // Two directions square to the line, and to each other.
  const side: Point = [along[1], -along[0], 0];
  const forward: Point = [side[1] * along[2] - side[2] * along[1], side[2] * along[0] - side[0] * along[2], side[0] * along[1] - side[1] * along[0]];
  const at = (down: number, radius: number, turn: number): Point =>
    [0, 1, 2].map((axis) => from[axis] + along[axis] * down + radius * (Math.cos(turn) * side[axis] + Math.sin(turn) * forward[axis])) as Point;
  const vertices: Point[] = [at(rings[0][0], 0, 0)];
  for (const [down, radius] of rings) for (let k = 0; k < around; k++) vertices.push(at(down, radius, (2 * Math.PI * k) / around));
  vertices.push(at(rings[rings.length - 1][0], 0, 0));
  const triangles: number[][] = [];
  const ring = (row: number, k: number) => 1 + row * around + (k % around);
  for (let k = 0; k < around; k++) {
    triangles.push([0, ring(0, k), ring(0, k + 1)]);
    for (let row = 0; row + 1 < rings.length; row++) {
      triangles.push([ring(row, k), ring(row + 1, k), ring(row + 1, k + 1)], [ring(row, k), ring(row + 1, k + 1), ring(row, k + 1)]);
    }
    triangles.push([vertices.length - 1, ring(rings.length - 1, k + 1), ring(rings.length - 1, k)]);
  }
  return { vertices, triangles };
};

const lean = (12 * Math.PI) / 180;
/** An arm from the shoulder, leaning out: 30cm of it. */
const armTo = (side: 1 | -1): { arm: Arm; along: Point } => {
  const along: Point = [side * Math.sin(lean), -Math.cos(lean), 0];
  const shoulder: Point = [side * 11, -6, 0];
  const at = (down: number) => shoulder.map((value, axis) => value + along[axis] * down) as Point;
  return { arm: { shoulder, elbow: at(15), wrist: at(30) }, along };
};

export const testBody = (): Body => {
  const [left, right] = [armTo(1), armTo(-1)];
  const solids = [
    { ...turned([0, 0, 0], [0, -1, 0], [[-14, 5], [-2, 5], [0, 5.5], [3, 9], [6, 11.5], [12, 11.5], [50, 11.5]], 32), part: bodyParts.trunk },
    { ...turned(left.arm.shoulder, left.along, [[-2, 2], [0, 2.8], [30, 2.5]], 16), part: bodyParts.left },
    { ...turned(right.arm.shoulder, right.along, [[-2, 2], [0, 2.8], [30, 2.5]], 16), part: bodyParts.right },
  ];
  const vertices: Point[] = [];
  const parts: number[] = [];
  const triangles: number[] = [];
  for (const solid of solids) {
    triangles.push(...solid.triangles.flat().map((index) => index + vertices.length));
    vertices.push(...solid.vertices);
    parts.push(...solid.vertices.map(() => solid.part));
  }
  return {
    vertices: Float32Array.from(vertices.flat()),
    triangles: Uint16Array.from(triangles),
    parts: Uint8Array.from(parts),
    arms: { left: left.arm, right: right.arm },
    waist: -30,
  };
};
