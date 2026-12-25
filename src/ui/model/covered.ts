import { type Body, bodyParts } from "../../body/body";
import type { Knitting } from "../../pattern/knitting";
import { isFabric } from "../../pattern/Stitch";

/** An edge of a sweater, which part of its wearer comes out of it there, and which way out is. */
interface Edge {
  points: Float32Array;
  out: readonly [number, number, number];
}

/**
 * Which of a body's vertices are inside a sweater, a 1 or a 0 each.
 *
 * Somebody comes out of a sweater in four places: the neck, the hem and two
 * cuffs. So what is in it is whatever is short of the edge there, the bit of
 * it that is nearest across the way out: an edge is not level. Nothing is
 * asked of what is between, which hangs clear of them in some places, and
 * comes near where they are out of it in others, as a hem does to a hand.
 */
export const coveredBy = ({ vertices, parts, arms }: Body, { stitches, rounds, roundPieces, roundKinds }: Knitting, positions: Float32Array): Uint8Array => {
  const edge = (piece: string, last: boolean, out: Edge["out"]): Edge | undefined => {
    // All the way round: the last of a piece may be only part of one.
    const whole = rounds.filter((_, index) => roundPieces[index] === piece && roundKinds[index] === "round");
    const ids = (whole[last ? whole.length - 1 : 0] ?? []).filter((id) => isFabric(stitches[id]));
    return ids.length ? { points: Float32Array.from(ids.flatMap((id) => [...positions.subarray(id * 3, id * 3 + 3)])), out } : undefined;
  };
  const down = ({ elbow, wrist }: Body["arms"]["left"]): Edge["out"] => {
    const way = [0, 1, 2].map((axis) => wrist[axis] - elbow[axis]);
    const length = Math.hypot(...way);
    return [way[0] / length, way[1] / length, way[2] / length];
  };
  const neck = edge("yoke", false, [0, 1, 0]);
  const hem = edge("body", true, [0, -1, 0]);
  const left = edge("sleeve-left", true, down(arms.left));
  const right = edge("sleeve-right", true, down(arms.right));

  const shortOf = (v: number, to: Edge | undefined): boolean => {
    if (!to) return false;
    const { points, out } = to;
    let nearest = Infinity;
    let beyond = 0;
    for (let p = 0; p < points.length; p += 3) {
      const x = points[p] - vertices[v * 3];
      const y = points[p + 1] - vertices[v * 3 + 1];
      const z = points[p + 2] - vertices[v * 3 + 2];
      const along = x * out[0] + y * out[1] + z * out[2];
      const across = x * x + y * y + z * z - along * along;
      if (across < nearest) [nearest, beyond] = [across, along];
    }
    return beyond > 0;
  };
  return Uint8Array.from(parts, (part, v) => {
    if (part === bodyParts.left) return shortOf(v, left) ? 1 : 0;
    if (part === bodyParts.right) return shortOf(v, right) ? 1 : 0;
    return shortOf(v, neck) && shortOf(v, hem) ? 1 : 0;
  });
};
