import { type Stitch, before as yarnBefore, isFabric, worksInto } from "../pattern/Stitch";
import { kinds } from "../pattern/kinds";

/**
 * Which stitches touch in the knitted fabric: each stitch's neighbours along
 * the yarn, the stitches it is worked into, and the stitches worked into it.
 *
 * A chart shows some of this and never all of it: a view leaves stitches out
 * (see views), and a chart closed up puts side by side stitches that are
 * rows or columns apart on paper. What the knitting itself has side by side
 * is here, by id, for whatever would know: where a chart is torn (see
 * ui/chart/breaks), and which of its rows and columns may close up (see
 * ui/chart/column-window).
 *
 * - Along the yarn: the stitch worked just before, and just after, past any
 *   steps between - along a round, on round the spiral from one round's last
 *   stitch to the next one's first, and back along a short row from its turn.
 *   The first stitch cast on has the last for the one before it, once the
 *   round is joined: the yarn's own way on from the last is into the next
 *   round.
 * - Below: the stitches it is knitted into - two for a decrease, none for a
 *   make-one or a cast-on - or the edge stitch it is picked up out of.
 * - Above: the stitch knitted into it, and any picked up out of it. A cast-on
 *   at an underarm has both: the body knits on from it, and the sleeve picks
 *   up out of it from its other side.
 */
export interface Neighbours {
  /** The stitch worked just before each, by id, and just after: -1 where there is none. */
  before: Int32Array;
  after: Int32Array;
  /** The stitch knitted into each: -1 where none is. */
  worked: Int32Array;
  /** The stitches picked up out of a stitch, for the few that have any. */
  picked: Map<number, number[]>;
  /** A round's join: the last stitch cast on, and the first, which it is joined to. */
  joined: Map<number, number>;
}

const known = new WeakMap<Stitch[], Neighbours>();

/** A sweater's stitches, each with what it touches: worked out once for the knitting. */
export const neighboursOf = (stitches: Stitch[]): Neighbours => {
  const found = known.get(stitches);
  if (found) return found;
  const size = stitches.length;
  const before = new Int32Array(size).fill(-1);
  const after = new Int32Array(size).fill(-1);
  const worked = new Int32Array(size).fill(-1);
  const picked = new Map<number, number[]>();
  const joined = new Map<number, number>();
  for (const stitch of stitches) {
    if (!isFabric(stitch)) continue;
    let last = yarnBefore(stitch, kinds[stitch.type].takes);
    while (last !== undefined && stitches[last] && !isFabric(stitches[last]) && last > 0) last = yarnBefore(stitches[last], kinds[stitches[last].type].takes);
    if (last !== undefined && last > 0 && stitches[last] && isFabric(stitches[last])) {
      before[stitch.id] = last;
      // The yarn's way on from the last stitch cast on is into the next round: back to the first is the join.
      if (stitch.id > last) after[last] = stitch.id;
      else joined.set(last, stitch.id);
    }
    for (const below of worksInto(stitch)) if (stitches[below] && isFabric(stitches[below])) worked[below] = stitch.id;
    if (stitch.from !== undefined) picked.set(stitch.from, [...(picked.get(stitch.from) ?? []), stitch.id]);
  }
  const made = { before, after, worked, picked, joined };
  known.set(stitches, made);
  return made;
};

/** The stitches a stitch stands on: those it is knitted into, or the one it is picked up out of. */
export const belowOf = (stitches: Stitch[], id: number): number[] => {
  const stitch = stitches[id];
  if (!stitch) return [];
  const below = worksInto(stitch).filter((one) => stitches[one] && isFabric(stitches[one]));
  return stitch.from !== undefined && stitches[stitch.from] && isFabric(stitches[stitch.from]) ? [...below, stitch.from] : below;
};

/** Every stitch a stitch touches: along the yarn, below and above. */
export const touching = (stitches: Stitch[], id: number, near: Neighbours = neighboursOf(stitches)): number[] => {
  const out = belowOf(stitches, id);
  for (const one of [near.before[id], near.after[id], near.worked[id]]) if (one >= 0) out.push(one);
  for (const one of near.picked.get(id) ?? []) out.push(one);
  const first = near.joined.get(id);
  if (first !== undefined) out.push(first);
  return out;
};
