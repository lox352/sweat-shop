import { adjacentStitchDistance } from "../constants";
import type { Knitting } from "../pattern/knitting";
import { type Stitch, isFabric, seen } from "../pattern/Stitch";
import { columnsOf, upFrom } from "./columns";
import { type Rope, ropesOf } from "./ropes";
import type { Tuning } from "./tuning";

/**
 * What the knitting does to its own stitches while it settles, whatever it is
 * settling on: the yarn between them, the length of a column, and the spring
 * of the fabric. Each is worked out once from the knitting, and then moves
 * the stitches of `x`, three numbers a stitch by id, when it is asked to.
 *
 * In centimetres: `cm` is how many a unit of the knitting's own is.
 */
export interface Tie {
  /** Puts right what is wrong, moving stitches. */
  apply(x: Float64Array): void;
  /** Said at the start of each substep, for what counts up over its passes. */
  begin?(): void;
}

const rounded = (stitch: Stitch) => stitch.width ?? adjacentStitchDistance;

/**
 * Ropes in sets, each of which touches any stitch once at most.
 *
 * Ropes are put right one after another, each from where the last left its
 * stitches. Along a round in the order it was knitted, a correction is handed
 * on from stitch to stitch always the same way, and every round - the neck
 * most - creeps round the body that way. Within a set the order is nothing.
 */
const inSets = (ropes: Rope[], count: number): Rope[] => {
  const busy = new Int32Array(count);
  const sets: Rope[][] = [];
  for (const rope of ropes) {
    const taken = busy[rope.a] | busy[rope.b];
    let set = 0;
    while (taken & (1 << set)) set++;
    busy[rope.a] |= 1 << set;
    busy[rope.b] |= 1 << set;
    (sets[set] ??= []).push(rope);
  }
  return sets.flat();
};

/** Which stitches are in a rib: in a round where knits and purls take turns, or a cast-on at the top of one. */
export const ribbed = ({ stitches, rounds, roundPieces }: Knitting): Uint8Array => {
  const out = new Uint8Array(stitches.length);
  const fabric = rounds.map((round) => round.filter((id) => isFabric(stitches[id])));
  const rib = fabric.map((round) => {
    const purls = round.filter((id) => ["p1", "bindOffPurl"].includes(seen(stitches[id]))).length;
    return purls > round.length * 0.2 && purls < round.length * 0.8;
  });
  fabric.forEach((round, index) => {
    const heads = !rib[index] && rib[index + 1] && roundPieces[index + 1] === roundPieces[index] && round.every((id) => stitches[id].type === "castOn");
    if (rib[index] || heads) for (const id of round) out[id] = 1;
  });
  return out;
};

/**
 * The yarn between two stitches: they may come no further apart than it is
 * long, but for the little that yarn gives, and be pushed only so close
 * before the knitting between them pushes back.
 *
 * And a rib draws in. Its purls sink behind its knits and it lies a quarter
 * narrower than the same stitches plain, but softly: it stretches back over a
 * head, or round a neck. So its stitches are drawn together along the round
 * by a spring that gives, where the rest is a limit that does not. How far it
 * gives is a compliance, which makes the rib as strong however many passes
 * it is solved in.
 *
 * Along the rounds in sets (see inSets); up the columns in the order they
 * were knitted, which hands a pull the whole length of a column in one pass.
 */
export const yarn = (knitting: Knitting, cm: number, tuning: Tuning, seconds: number): Tie => {
  const { stitches, roundHeight } = knitting;
  const all = ropesOf(stitches, roundHeight);
  const ropes = [...inSets(all.filter((rope) => rope.kind !== "below"), stitches.length), ...all.filter((rope) => rope.kind === "below")];
  const rib = ribbed(knitting);
  const a = Int32Array.from(ropes, (rope) => rope.a * 3);
  const b = Int32Array.from(ropes, (rope) => rope.b * 3);
  const most = Float64Array.from(ropes, (rope) => rope.length * cm * tuning.stretch);
  const drawn = Float64Array.from(ropes, (rope) => (rope.kind === "before" && rib[rope.a] && rib[rope.b] ? rope.length * cm * tuning.ribWidth : Infinity));
  // A rib is pushed together from the width it lies at, not from the plain fabric's, or it would never get there.
  const least = Float64Array.from(ropes, (rope, r) => (rope.kind === "before" ? Math.min(rope.length * cm, drawn[r]) * tuning.bunchAcross : rope.length * cm * tuning.bunchDown));
  const soft = tuning.ribCompliance / (seconds * seconds);
  const pulled = new Float64Array(ropes.length);
  return {
    begin: () => void pulled.fill(0),
    apply: (x) => {
      for (let r = 0; r < a.length; r++) {
        const p = a[r];
        const q = b[r];
        const dx = x[q] - x[p];
        const dy = x[q + 1] - x[p + 1];
        const dz = x[q + 2] - x[p + 2];
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        let over = 0;
        if (length > most[r]) over = length - most[r];
        else if (length < least[r]) over = length - least[r];
        else if (length > drawn[r]) {
          const pull = (length - drawn[r] + soft * pulled[r]) / (2 + soft);
          pulled[r] -= pull;
          over = 2 * pull;
        }
        if (over === 0 || length < 1e-9) continue;
        const share = (0.5 * over) / length;
        x[p] += share * dx;
        x[p + 1] += share * dy;
        x[p + 2] += share * dz;
        x[q] -= share * dx;
        x[q + 1] -= share * dy;
        x[q + 2] -= share * dz;
      }
    },
  };
};

/**
 * Each stitch held within reach of the cast-on at the top of its column, by
 * the yarn up the column between them. The ropes already imply it, but would
 * take as many passes as a sleeve has rounds to say so, and stretch like
 * rubber until then.
 *
 * The pull is shared. Moving only the lower end, as if the neck were held,
 * leaves nothing pulling back on the neck, which then turns, and turns the
 * whole sweater after it: so a taut tether moves its stitch half the way and
 * its anchors the other half, shared among every tether on them.
 *
 * A column that begins part way down, at a make-one or an underarm's cast-on,
 * has nothing above it, and is drawn out of the strand between the stitches
 * either side: it is tethered to half way between their two anchors, by the
 * longer of the two ways up.
 */
export const tethers = (knitting: Knitting, cm: number, tuning: Tuning): Tie => {
  const { stitches, rounds, roundHeight } = knitting;
  const count = stitches.length;
  const size = (stitch: Stitch, across: boolean) => (across ? rounded(stitch) : stitch.rise ?? roundHeight) * cm * tuning.stretch;
  const anchor = new Int32Array(count).fill(-1);
  const other = new Int32Array(count).fill(-1);
  const reach = new Float64Array(count);
  for (const id of rounds[0]) if (isFabric(stitches[id])) anchor[id] = id;
  /** The way up by the first stitch after this one with anything above it, along the round over any others with nothing. */
  const wayAfter = (stitch: Stitch): { anchor: number; reach: number } | undefined => {
    let along = size(stitch, true);
    for (let id = stitch.id + 1, seenStitches = 0; id < count && seenStitches < 400; id++) {
      const next = stitches[id];
      if (next.type === "turn") return undefined;
      if (!isFabric(next)) continue;
      seenStitches++;
      const up = upFrom(next, stitches);
      if (!up || anchor[up.id] < 0) return undefined;
      if (!up.across) return { anchor: anchor[up.id], reach: reach[up.id] + size(next, false) + along };
      along += size(next, true);
    }
    return undefined;
  };
  for (const stitch of stitches) {
    const { id } = stitch;
    if (!isFabric(stitch) || anchor[id] === id) continue;
    const up = upFrom(stitch, stitches);
    if (!up || anchor[up.id] < 0) continue;
    anchor[id] = anchor[up.id];
    reach[id] = reach[up.id] + size(stitch, up.across);
    if (!up.across) {
      other[id] = other[up.id];
      continue;
    }
    const after = wayAfter(stitch);
    if (after && after.anchor !== anchor[id]) {
      other[id] = after.anchor;
      reach[id] = Math.max(reach[id], after.reach);
    }
  }
  const held = Int32Array.from(stitches.filter((stitch) => anchor[stitch.id] >= 0 && anchor[stitch.id] !== stitch.id), (stitch) => stitch.id);
  const anchors = [...new Set([...anchor, ...other])].filter((id) => id >= 0);
  const back = new Float64Array(count * 3);
  const pulls = new Int32Array(count);
  return {
    apply: (x) => {
      for (const id of anchors) {
        back[id * 3] = back[id * 3 + 1] = back[id * 3 + 2] = 0;
        pulls[id] = 0;
      }
      for (let k = 0; k < held.length; k++) {
        const id = held[k];
        const at = id * 3;
        const p = anchor[id] * 3;
        const q = other[id] >= 0 ? other[id] * 3 : p;
        const dx = (x[p] + x[q]) / 2 - x[at];
        const dy = (x[p + 1] + x[q + 1]) / 2 - x[at + 1];
        const dz = (x[p + 2] + x[q + 2]) / 2 - x[at + 2];
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (length <= reach[id]) continue;
        const share = (0.5 * (length - reach[id])) / length;
        x[at] += share * dx;
        x[at + 1] += share * dy;
        x[at + 2] += share * dz;
        back[p] -= share * dx;
        back[p + 1] -= share * dy;
        back[p + 2] -= share * dz;
        pulls[p / 3]++;
        if (q === p) continue;
        back[q] -= share * dx;
        back[q + 1] -= share * dy;
        back[q + 2] -= share * dz;
        pulls[q / 3]++;
      }
      for (const id of anchors) {
        if (!pulls[id]) continue;
        for (let axis = 0; axis < 3; axis++) x[id * 3 + axis] += back[id * 3 + axis] / pulls[id];
      }
    },
  };
};

/**
 * The spring of the fabric: it curves round a body, but does not fold.
 *
 * Held by its ropes alone, knitting with more room than the body has lies in
 * pleats, and creases round the collar cost it nothing. So each stitch is
 * moved a little back to where it would lie, left to itself, between the
 * stitches a few either side of it, along its round and up its column, and
 * they the other way, as much as it moves; all at once, so that nothing is
 * handed on round a round. That straightens a fold and hardly changes a length: slack is taken
 * up by the stitches bunching, as knitting takes it.
 *
 * `knitted` is where the stitches lay before anything was done to them. The
 * curve of its rounds is the one come back to; its columns are to lie flat,
 * so that nothing bends them but the body and their weight. `shares` are how
 * much of the way back they go each time, from a fold, and to a column square
 * to its round.
 */
export const spring = (knitting: Knitting, knitted: Float32Array, cm: number, tuning: Tuning, shares: { fold: number; square: number }): Tie => {
  const { stitches, rounds, roundHeight } = knitting;
  const count = stitches.length;
  const before = new Int32Array(count).fill(-1);
  const after = new Int32Array(count).fill(-1);
  // Along the round the yarn runs on in: not across a turn.
  for (const rope of ropesOf(stitches, roundHeight)) {
    if (rope.kind === "before" && rope.length <= rounded(stitches[rope.a])) [before[rope.a], after[rope.b]] = [rope.b, rope.a];
  }
  const above = columnsOf(stitches);
  const roundOf = new Int32Array(count).fill(-1);
  const fabric = rounds.map((round, index) => Int32Array.from(round.filter((id) => isFabric(stitches[id]) && ((roundOf[id] = index), true))));
  const rib = ribbed(knitting);
  const walk = (from: number, step: Int32Array, span: number) => {
    let at = from;
    for (let steps = 0; steps < span && at >= 0; steps++) at = step[at];
    return at;
  };
  /** Three stitches in a line, the middle one second, and how far that lies from half way between the others, twice over, left to itself. */
  const lines = (lengths: number[], apart: number, from: (id: number, span: number) => [number, number, number], bowOf: (p: number, m: number, q: number) => number) => {
    const ids: number[] = [];
    const bow: number[] = [];
    // So many centimetres, whatever the tension: how far wool holds itself straight is the wool's own, not its stitches'.
    const spans = [...new Set(lengths.map((length) => Math.max(1, Math.round(length / (apart * cm)))))];
    for (const span of spans) {
      for (let id = 0; id < count; id++) {
        if (roundOf[id] < 0) continue;
        const [p, m, q] = from(id, span);
        if (p < 0 || m < 0 || q < 0) continue;
        ids.push(p * 3, m * 3, q * 3);
        bow.push(bowOf(p, m, q));
      }
    }
    return { ids: Int32Array.from(ids), bow: Float64Array.from(bow), share: shares.fold / Math.max(spans.length, 1) };
  };
  const along = lines(tuning.springAcross, adjacentStitchDistance, (id, span) => [walk(id, before, span), id, walk(id, after, span)], (p, m, q) => {
    const away = Math.hypot(...[0, 1, 2].map((axis) => knitted[p * 3 + axis] - 2 * knitted[m * 3 + axis] + knitted[q * 3 + axis])) * cm;
    // Drawn in, a rib's round curves by as much less as it is shorter.
    return rib[m] ? away * tuning.ribWidth : away;
  });
  // Up from its lowest, so that where two stitches are worked into one there is a line from each: from the first of them alone, every increase would push the same way round, and turn the neck.
  const up = lines(
    tuning.springDown,
    roundHeight,
    (id, span) => {
      const middle = walk(id, above, span);
      return [id, middle, walk(middle, above, span)];
    },
    // A round is knitted round and wants to be: a column is knitted flat, and any bend the pose gave it is only the pose's.
    () => 0,
  );
  /** Each stitch worked straight up out of one below it, with the two either side of it and the one below; and how far to one side of it that lay, in the stitches either side. */
  const square = { ids: [] as number[], lean: [] as number[] };
  for (const stitch of stitches) {
    const { id } = stitch;
    const [b, a, u] = [before[id], after[id], above[id]];
    if (roundOf[id] < 0 || b < 0 || a < 0 || u < 0 || upFrom(stitch, stitches)?.across) continue;
    let [aside, wide] = [0, 0];
    for (let axis = 0; axis < 3; axis++) {
      const [pa, pb] = [knitted[a * 3 + axis], knitted[b * 3 + axis]];
      aside += (knitted[u * 3 + axis] - (pa + pb) / 2) * (pa - pb);
      wide += (pa - pb) ** 2;
    }
    square.ids.push(b * 3, a * 3, u * 3);
    square.lean.push(aside / (wide || 1));
  }
  const squareIds = Int32Array.from(square.ids);
  const lean = Float64Array.from(square.lean);
  const middles = new Float64Array(rounds.length * 3);
  const shift = new Float64Array(count * 3);
  const moving = Int32Array.from(stitches.filter(isFabric), (stitch) => stitch.id * 3);

  /**
   * Takes out of a round's moves whatever would turn it about its own middle.
   *
   * A fabric's spring can't turn it round, any more than it can carry it off.
   * But a round is bowed out from its middle, and where it is no circle that
   * is not quite along the bend of the three stitches moved: each pushes a
   * little to one side, and what is left over, all the way round, turns the
   * neck, or spins a sweater with nothing to hold it.
   */
  const untwist = (x: Float64Array, round: Int32Array, o: number) => {
    // How much it is turned, and how much of that each way of turning would come to: the round's own inertia.
    let [lx, ly, lz, xx, yy, zz, xy, yz, zx] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let k = 0; k < round.length; k++) {
      const at = round[k] * 3;
      const rx = x[at] - middles[o];
      const ry = x[at + 1] - middles[o + 1];
      const rz = x[at + 2] - middles[o + 2];
      lx += ry * shift[at + 2] - rz * shift[at + 1];
      ly += rz * shift[at] - rx * shift[at + 2];
      lz += rx * shift[at + 1] - ry * shift[at];
      xx += ry * ry + rz * rz;
      yy += rz * rz + rx * rx;
      zz += rx * rx + ry * ry;
      xy -= rx * ry;
      yz -= ry * rz;
      zx -= rz * rx;
    }
    const [cx, cy, cz] = [yy * zz - yz * yz, yz * zx - xy * zz, xy * yz - yy * zx];
    const whole = xx * cx + xy * cy + zx * cz;
    if (whole < 1e-9) return;
    const wx = (cx * lx + cy * ly + cz * lz) / whole;
    const wy = (cy * lx + (xx * zz - zx * zx) * ly + (xy * zx - xx * yz) * lz) / whole;
    const wz = (cz * lx + (xy * zx - xx * yz) * ly + (xx * yy - xy * xy) * lz) / whole;
    for (let k = 0; k < round.length; k++) {
      const at = round[k] * 3;
      const rx = x[at] - middles[o];
      const ry = x[at + 1] - middles[o + 1];
      const rz = x[at + 2] - middles[o + 2];
      shift[at] -= wy * rz - wz * ry;
      shift[at + 1] -= wz * rx - wx * rz;
      shift[at + 2] -= wx * ry - wy * rx;
    }
  };

  const straighten = (x: Float64Array, { ids, bow, share: part }: ReturnType<typeof lines>, round: boolean) => {
    shift.fill(0);
    for (let t = 0; t < bow.length; t++) {
      const p = ids[t * 3];
      const m = ids[t * 3 + 1];
      const q = ids[t * 3 + 2];
      let dx = x[p] - 2 * x[m] + x[q];
      let dy = x[p + 1] - 2 * x[m + 1] + x[q + 1];
      let dz = x[p + 2] - 2 * x[m + 2] + x[q + 2];
      if (round) {
        // Back to its curve, which bows out from the middle of its round, square to the round there.
        const o = roundOf[m / 3] * 3;
        const tx = x[q] - x[p];
        const ty = x[q + 1] - x[p + 1];
        const tz = x[q + 2] - x[p + 2];
        let ix = middles[o] - x[m];
        let iy = middles[o + 1] - x[m + 1];
        let iz = middles[o + 2] - x[m + 2];
        const lengthwise = (ix * tx + iy * ty + iz * tz) / (tx * tx + ty * ty + tz * tz || 1);
        ix -= lengthwise * tx;
        iy -= lengthwise * ty;
        iz -= lengthwise * tz;
        const want = bow[t] / (Math.sqrt(ix * ix + iy * iy + iz * iz) || 1);
        dx -= want * ix;
        dy -= want * iy;
        dz -= want * iz;
      } else {
        // Up a column, which lay nearly straight: only as much as it is bent more than it was, whichever way.
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (length <= bow[t]) continue;
        const over = 1 - bow[t] / length;
        dx *= over;
        dy *= over;
        dz *= over;
      }
      shift[p] -= dx;
      shift[p + 1] -= dy;
      shift[p + 2] -= dz;
      shift[m] += 2 * dx;
      shift[m + 1] += 2 * dy;
      shift[m + 2] += 2 * dz;
      shift[q] -= dx;
      shift[q + 1] -= dy;
      shift[q + 2] -= dz;
    }
    if (round) fabric.forEach((ids, index) => untwist(x, ids, index * 3));
    const by = part / 6;
    for (let k = 0; k < moving.length; k++) {
      const at = moving[k];
      x[at] += by * shift[at];
      x[at + 1] += by * shift[at + 1];
      x[at + 2] += by * shift[at + 2];
    }
  };
  /**
   * Columns brought back square to their rounds, or as far from it as they
   * lay. Nothing else minds a yoke whose columns all lean one way, and the
   * least push, given long enough, leans them, and the neck goes round.
   *
   * What is put right is how far the stitch below is to one side of half way
   * between the two either side: it goes back along them, and they turn to
   * meet it, by as much as leaves the three together neither moved nor turned.
   */
  const straightenUp = (x: Float64Array) => {
    shift.fill(0);
    for (let t = 0; t < lean.length; t++) {
      const b = squareIds[t * 3];
      const a = squareIds[t * 3 + 1];
      const u = squareIds[t * 3 + 2];
      const wx = x[a] - x[b];
      const wy = x[a + 1] - x[b + 1];
      const wz = x[a + 2] - x[b + 2];
      const ux = x[u] - (x[a] + x[b]) / 2;
      const uy = x[u + 1] - (x[a + 1] + x[b + 1]) / 2;
      const uz = x[u + 2] - (x[a + 2] + x[b + 2]) / 2;
      const wide = wx * wx + wy * wy + wz * wz;
      const off = ux * wx + uy * wy + uz * wz - lean[t] * wide;
      // Which way each of the two either side goes: up or down the column, but for half of what the one below goes along the round.
      const vx = ux - 2 * lean[t] * wx;
      const vy = uy - 2 * lean[t] * wy;
      const vz = uz - 2 * lean[t] * wz;
      const by = off / (1.5 * wide + 2 * (vx * vx + vy * vy + vz * vz) || 1);
      shift[u] -= by * wx;
      shift[u + 1] -= by * wy;
      shift[u + 2] -= by * wz;
      shift[a] += by * (wx / 2 - vx);
      shift[a + 1] += by * (wy / 2 - vy);
      shift[a + 2] += by * (wz / 2 - vz);
      shift[b] += by * (wx / 2 + vx);
      shift[b + 1] += by * (wy / 2 + vy);
      shift[b + 2] += by * (wz / 2 + vz);
    }
    // Each stitch is in three: below one, and either side of two.
    const by = shares.square / 3;
    for (let k = 0; k < moving.length; k++) {
      const at = moving[k];
      x[at] += by * shift[at];
      x[at + 1] += by * shift[at + 1];
      x[at + 2] += by * shift[at + 2];
    }
  };
  return {
    apply: (x) => {
      fabric.forEach((round, index) => {
        let [sx, sy, sz] = [0, 0, 0];
        for (let k = 0; k < round.length; k++) {
          sx += x[round[k] * 3];
          sy += x[round[k] * 3 + 1];
          sz += x[round[k] * 3 + 2];
        }
        middles[index * 3] = sx / round.length;
        middles[index * 3 + 1] = sy / round.length;
        middles[index * 3 + 2] = sz / round.length;
      });
      straighten(x, along, true);
      straighten(x, up, false);
      straightenUp(x);
    },
  };
};
