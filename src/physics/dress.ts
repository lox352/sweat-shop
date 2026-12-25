import { type Arm, type Body, type Point, type Side } from "../body/body";
import type { Knitting } from "../pattern/knitting";
import { isFabric } from "../pattern/Stitch";
import { type Pose } from "./pose";
import { type Field, type Touch, distanceAt } from "./touch";
import { type Vec, add, length, lerp, scale, sub } from "./vector";

/** How high above the notch of the breastbone the middle of the cast-on starts, and how far clear of the skin every stitch does, in centimetres. */
const neckHeight = 1.5;
const clear = 0.6;
/** How far a stitch inside the body is carried at a time, on its way out, in centimetres. */
const stride = 0.25;
/** How many of a sleeve's rounds it takes to come over from its armhole, where it is joined to the yoke, to the arm. */
const joined = 30;

/** The side a sleeve is on, by where the pose has its arm. */
export const sideOf = (pose: Pose, piece: string): Side | undefined => {
  const across = pose.axes[piece]?.direction[0] ?? 0;
  return Math.abs(across) < 1e-6 ? undefined : across > 0 ? "left" : "right";
};

/** What each piece lies on: the yoke, the first, the whole body; a sleeve its arm; the sweater's body the trunk. */
export const fieldFor = (touch: Touch, pose: Pose, knitting: Knitting, piece: string): Field =>
  piece === knitting.roundPieces[0] ? touch.whole : sideOf(pose, piece) ? touch.arms : touch.trunk;

/** A point down an arm, by how far it is from the shoulder: through the elbow, and on past the wrist. */
const downArm = ({ shoulder, elbow, wrist }: Arm, far: number): Vec => {
  const upper = length(sub(elbow, shoulder));
  return far <= upper ? lerp(shoulder, elbow, far / upper) : lerp(elbow, wrist, (far - upper) / length(sub(wrist, elbow)));
};

/** The middle of the trunk at a height, side to side and front to back. */
const middleOfTrunk = (trunk: Field, y: number): Vec | undefined => {
  let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let x = -15; x <= 15; x += 0.5) {
    for (let z = -22; z <= 22; z += 0.5) {
      if (distanceAt(trunk, x, y, z) >= 0) continue;
      [x0, x1, z0, z1] = [Math.min(x0, x), Math.max(x1, x), Math.min(z0, z), Math.max(z1, z)];
    }
  }
  return x1 >= x0 ? [(x0 + x1) / 2, y, (z0 + z1) / 2] : undefined;
};

/**
 * The sweater put on: the blocked pose, in centimetres, with each round moved
 * to go round the part of the body it is for, and no stitch left inside it.
 *
 * It is only where the settling starts from, and is allowed to be torn a
 * little: a rope too long is pulled in. What it must get right is which side
 * of the skin everything is on, since the settling only ever moves a stitch
 * to the nearest outside: a sleeve that starts beside its arm stays beside it.
 *
 * - The neck goes round the neck, and the yoke comes over from there to the
 *   middle of the trunk at the underarm. The body goes round the trunk,
 *   height by height.
 * - A sleeve goes down its arm by its knitted length, not by where the pose
 *   has it. The pose bunches a sleeve's rounds where it bends, and a cuff
 *   laid on the arm from there starts above the forearm's widest and must be
 *   dragged over it, and may not get there.
 * - Whatever of the body or a sleeve is still inside is carried straight out
 *   from the middle of the part it is round, so that it comes out on its own
 *   side. The yoke is round no one part, and comes out by the nearest skin:
 *   carried sideways out of a shoulder it would come out past the arm, inside
 *   out and folded over, and now and then would never right itself.
 */
export const dress = (knitting: Knitting, pose: Pose, body: Body, touch: Touch, cm: number): Float64Array => {
  const { rounds, roundPieces, stitches, roundHeight } = knitting;
  const x = Float64Array.from(pose.positions, (value) => value * cm);
  const fabric = rounds.map((round) => round.filter((id) => isFabric(stitches[id])));
  const middleOf = (ids: number[]): Vec => {
    const sum: Vec = [0, 0, 0];
    for (const id of ids) for (let axis = 0; axis < 3; axis++) sum[axis] += x[id * 3 + axis];
    return scale(sum, 1 / ids.length);
  };
  const lift = neckHeight - middleOf(fabric[0])[1];
  for (let at = 1; at < x.length; at += 3) x[at] += lift;

  /** The trunk's middles, to the nearest half centimetre of height, each worked out once. */
  const middles = new Map<number, Vec | undefined>();
  const trunkAt = (height: number): Vec | undefined => {
    const half = Math.round(height * 2);
    if (!middles.has(half)) middles.set(half, middleOfTrunk(touch.trunk, half / 2));
    return middles.get(half);
  };

  const yoke = roundPieces[0];
  const divide = roundPieces.findIndex((piece) => piece !== yoke && !sideOf(pose, piece));
  const divideHeight = middleOf(fabric[divide])[1];
  const atDivide = trunkAt(divideHeight) ?? [0, divideHeight, 0];

  /** How far each round moves. */
  const move = (round: number): Vec => {
    const piece = roundPieces[round];
    const middle = middleOf(fabric[round]);
    const side = sideOf(pose, piece);
    if (piece === yoke) {
      const share = Math.min(Math.max((neckHeight - middle[1]) / (neckHeight - divideHeight), 0), 1);
      return [atDivide[0] * share, 0, atDivide[2] * share];
    }
    if (!side) {
      const trunk = trunkAt(middle[1]) ?? atDivide;
      return [trunk[0] - middle[0], 0, trunk[2] - middle[2]];
    }
    const { direction } = pose.axes[piece];
    const origin = add(scale(pose.axes[piece].origin, cm), [0, lift, 0]);
    const along = (point: Vec) => sub(point, origin).reduce((sum, value, axis) => sum + value * direction[axis], 0);
    const first = roundPieces.indexOf(piece);
    const posed = along(middle);
    const down = Math.max(posed, along(middleOf(fabric[first])) + (round - first) * roundHeight * cm);
    const { shoulder } = body.arms[side];
    const arm = downArm(body.arms[side], Math.max(shoulder[1] - origin[1], 0) + Math.max(down, 0));
    const share = Math.min((round - first) / joined, 1) * Math.min(Math.max(1 + down / 8, 0), 1);
    return scale(sub(arm, add(origin, scale(direction, posed))), share);
  };
  const moves = rounds.map((_, round) => (fabric[round].length ? move(round) : ([0, 0, 0] as Vec)));
  fabric.forEach((round, index) => {
    for (const id of round) for (let axis = 0; axis < 3; axis++) x[id * 3 + axis] += moves[index][axis];
  });

  const armLine = (side: Side): Vec[] => Array.from({ length: 140 }, (_, half) => downArm(body.arms[side], half / 2));
  /** Which way is out of the skin, where it was last asked. */
  const out = new Float64Array(3);
  const armLines = { left: armLine("left"), right: armLine("right") };
  fabric.forEach((round, index) => {
    const piece = roundPieces[index];
    const field = fieldFor(touch, pose, knitting, piece);
    const side = sideOf(pose, piece);
    for (const id of round) {
      const at = id * 3;
      const under = () => clear - distanceAt(field, x[at], x[at + 1], x[at + 2], out);
      if (under() <= 0) continue;
      if (piece === yoke) {
        for (let steps = 0, deep = under(); steps < 400 && deep > 0; steps++, deep = under()) {
          const far = Math.min(stride, deep + 0.02);
          for (let axis = 0; axis < 3; axis++) x[at + axis] += far * out[axis];
        }
        continue;
      }
      const point: Point = [x[at], x[at + 1], x[at + 2]];
      let from: Vec;
      if (side) {
        from = armLines[side].reduce((best, candidate) => (length(sub(point, candidate)) < length(sub(point, best)) ? candidate : best));
      } else {
        const middle = trunkAt(Math.min(point[1], -2)) ?? [0, 0, 0];
        from = [middle[0], point[1], middle[2]];
      }
      const away = sub(point, from);
      const step = scale(away, stride / (length(away) || 1));
      for (let steps = 0; steps < 200 && under() > 0; steps++) {
        for (let axis = 0; axis < 3; axis++) x[at + axis] += step[axis];
      }
    }
  });
  return x;
};
