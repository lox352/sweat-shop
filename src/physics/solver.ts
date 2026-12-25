import type { Body } from "../body/body";
import { cmPerUnit } from "../constants";
import type { Tension } from "../pattern/design";
import type { Knitting } from "../pattern/knitting";
import { isFabric } from "../pattern/Stitch";
import { dress, fieldFor } from "./dress";
import { pose } from "./pose";
import { spring, tethers, yarn } from "./ties";
import { distanceAt, touchOf } from "./touch";
import { type Tuning, defaultTuning } from "./tuning";

/**
 * Settles a sweater on somebody: where it comes to rest, put on them and let
 * go. Nothing is pinned. It hangs from the neck and the shoulders as a
 * sweater worn does, and stands out from the body by the ease it has.
 *
 * A small position-based solver over typed arrays: each substep, every stitch
 * goes on as it was going and falls a little; then what holds the knitting
 * together puts right what that did to it (see ties), and whatever has gone
 * into the body is put back on its skin (see touch), several times over. It
 * runs in Node in a few minutes and gives the same answer every time.
 *
 * It knows no design and no size: it is given a knitting, its tension and a
 * body, and gives back where every stitch lies, in centimetres, in the body's
 * frame.
 */
export interface Progress {
  /** Simulated seconds so far, and how fast the average stitch is still getting anywhere, in centimetres a second. */
  seconds: number;
  speed: number;
}

export interface Settled {
  /** Three numbers a stitch, by id: a step's, which is no stitch, are the pose's and mean nothing. */
  positions: Float32Array;
  seconds: number;
  speed: number;
  /** Whether it came to rest, rather than running out of time. */
  rested: boolean;
  /** How far a point is clear of the skin that a piece lies on, in centimetres: none, where the fabric touches it. */
  clearOf: (piece: string, x: number, y: number, z: number) => number;
}

/** How far the arms are held out in the pose it is put on from, in degrees. Less than a body holds its own: a sleeve is laid down its arm as it is dressed. */
const armAngle = 12;
/** Simulated seconds between one look at how fast it is going and the next. */
const look = 1 / 60;

export const settle = (
  knitting: Knitting,
  tension: Pick<Tension, "stitchesPer10cm">,
  body: Body,
  overrides: Partial<Tuning> = {},
  onProgress?: (progress: Progress, positions: Float64Array) => void,
): Settled => {
  const tuning = { ...defaultTuning, ...overrides };
  const { stitches, rounds, roundPieces } = knitting;
  const cm = cmPerUnit(tension);
  const h = 1 / tuning.rate;
  /** The share of the way a thing that happens this fast goes in this long. */
  const share = (rate: number, seconds: number) => 1 - Math.exp(-rate * seconds);

  const posed = pose(knitting, { armAngle });
  const touch = touchOf(body);
  const x = dress(knitting, posed, body, touch, cm);
  const last = Float64Array.from(x);

  const between = [yarn(knitting, cm, tuning, h), tethers(knitting, cm, tuning)];
  const unfold = spring(knitting, posed.positions, cm, tuning, { fold: share(tuning.spring, h), square: share(tuning.square, h) });

  /* The skin, felt by each piece's stitches in the field that piece lies on, on every third pass and the last. */
  const pieces = [...new Set(roundPieces)];
  const feeling = pieces.map((piece) => ({
    field: fieldFor(touch, posed, knitting, piece),
    ids: Int32Array.from(rounds.flatMap((round, index) => (roundPieces[index] === piece ? round.filter((id) => isFabric(stitches[id])) : [])), (id) => id * 3),
  }));
  const touches = (pass: number) => pass === tuning.passes - 1 || pass % 3 === 2;
  const touchesEach = Array.from({ length: tuning.passes }, (_, pass) => pass).filter(touches).length;
  const slides = 1 - share(tuning.friction, h / touchesEach);
  const out = new Float64Array(3);
  const feel = () => {
    for (const { field, ids } of feeling) {
      for (let k = 0; k < ids.length; k++) {
        const at = ids[k];
        const inside = tuning.thickness - distanceAt(field, x[at], x[at + 1], x[at + 2], out);
        if (inside <= 0) continue;
        x[at] += out[0] * inside;
        x[at + 1] += out[1] * inside;
        x[at + 2] += out[2] * inside;
        // What it was doing along the skin, mostly undone, and into it, altogether.
        const vx = x[at] - last[at];
        const vy = x[at + 1] - last[at + 1];
        const vz = x[at + 2] - last[at + 2];
        const through = vx * out[0] + vy * out[1] + vz * out[2];
        const away = Math.max(through, 0);
        last[at] = x[at] - (vx - through * out[0]) * slides - away * out[0];
        last[at + 1] = x[at + 1] - (vy - through * out[1]) * slides - away * out[1];
        last[at + 2] = x[at + 2] - (vz - through * out[2]) * slides - away * out[2];
      }
    }
  };

  /* The hem and the cuffs, tugged straight at first: the last few rounds of every piece but the yoke. */
  const moving = Int32Array.from(stitches.filter(isFabric), (stitch) => stitch.id * 3);
  const tugged = new Uint8Array(stitches.length);
  for (const piece of pieces.slice(1)) {
    for (const round of rounds.filter((_, index) => roundPieces[index] === piece).slice(-4)) for (const id of round) tugged[id] = 1;
  }

  const damp = Math.exp(-tuning.damping * h);
  const substeps = Math.max(1, Math.round(look * tuning.rate));
  /*
   * Whether it is still going anywhere, which is not whether it is moving: a
   * stitch pulled one way by its yarn and pushed another by the skin quivers
   * where it is for good. So what is looked at is where each has been on
   * average, from one stretch of time to the next, and that is where it is
   * said to have come to rest.
   */
  const looks = Math.max(1, Math.round(tuning.restSeconds / look));
  const sum = new Float64Array(x.length);
  let middle: Float64Array | undefined;
  let looked = 0;
  let seconds = 0;
  let rested = false;
  let speed = Infinity;
  while (seconds < tuning.mostSeconds && !rested) {
    const tug = seconds < tuning.tugSeconds ? tuning.tug : 0;
    for (let substep = 0; substep < substeps; substep++) {
      for (let k = 0; k < moving.length; k++) {
        const at = moving[k];
        for (let axis = at; axis < at + 3; axis++) {
          const step = (x[axis] - last[axis]) * damp;
          last[axis] = x[axis];
          x[axis] += step;
        }
        x[at + 1] -= tuning.gravity * (1 + tug * tugged[at / 3]) * h * h;
      }
      for (const tie of between) tie.begin?.();
      for (let pass = 0; pass < tuning.passes; pass++) {
        for (const tie of between) tie.apply(x);
        if (touches(pass)) feel();
      }
      unfold.apply(x);
    }
    seconds += substeps * h;
    for (let at = 0; at < x.length; at++) sum[at] += x[at];
    if (++looked === looks) {
      const now = sum.map((total) => total / looks);
      if (middle) {
        let moved = 0;
        for (let k = 0; k < moving.length; k++) {
          const at = moving[k];
          moved += Math.hypot(now[at] - middle[at], now[at + 1] - middle[at + 1], now[at + 2] - middle[at + 2]);
        }
        speed = moved / Math.max(moving.length, 1) / (looks * substeps * h);
        rested = speed < tuning.restSpeed && tug === 0;
      }
      middle = now;
      sum.fill(0);
      looked = 0;
    }
    onProgress?.({ seconds, speed }, x);
  }
  return { positions: Float32Array.from(middle ?? x), seconds, speed, rested, clearOf: (piece, px, py, pz) => distanceAt(fieldFor(touch, posed, knitting, piece), px, py, pz) - tuning.thickness };
};
