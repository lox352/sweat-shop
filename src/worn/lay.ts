import { cmPerUnit } from "../constants";
import type { Tension } from "../pattern/design";
import type { Knitting } from "../pattern/knitting";
import { worksInto } from "../pattern/Stitch";
import { measure, placesOf, shortRowsOf } from "./places";
import { skinUnder } from "./skin";
import { spiralled } from "./spiral";
import { type Surface, type Worn, numbers } from "./worn";

/** How far from where the pieces join it takes one to stand as far out, or come as far in, as it would by itself: see lay. */
const join = 12;
/** The same up the yoke: further, or a big one would stand off the shoulders in a ledge. */
const yokeJoin = 24;

const nearestTurn = (turn: number) => turn - Math.round(turn);

/** A row of evenly spaced values read between, held at its ends. */
const along = (values: ArrayLike<number>, share: number): number => {
  const at = Math.min(Math.max(share, 0), 1) * (values.length - 1);
  const low = Math.min(Math.floor(at), Math.max(values.length - 2, 0));
  const high = Math.min(low + 1, values.length - 1);
  return values[low] + (values[high] - values[low]) * (at - low);
};

/** The weights of the four points about a place between the middle two, into `out`, for a curve through them all: straight lines would show as facets in the light. */
const curve = (t: number, out: Float64Array) => {
  out[0] = ((2 - t) * t - 1) * t * 0.5;
  out[1] = ((3 * t - 5) * t * t + 2) * 0.5;
  out[2] = ((4 - 3 * t) * t + 1) * t * 0.5;
  out[3] = (t - 1) * t * t * 0.5;
};
const byRow = new Float64Array(4);
const byCol = new Float64Array(4);

/** A surface read at a place on it, into `out`: how far down it, from 0 to 1, and how far round. */
const readAt = ({ rows, cols, points }: Surface, down: number, round: number, out: Float64Array) => {
  const row = Math.min(Math.max(down, 0), 1) * (rows - 1);
  const top = Math.min(Math.floor(row), Math.max(rows - 2, 0));
  const col = round * cols;
  const left = Math.floor(col);
  curve(row - top, byRow);
  curve(col - left, byCol);
  out.fill(0);
  for (let r = 0; r < 4; r++) {
    const at = Math.min(Math.max(top + r - 1, 0), rows - 1) * cols;
    for (let c = 0; c < 4; c++) {
      const weight = byRow[r] * byCol[c];
      const point = (at + ((left + c - 1 + 2 * cols) % cols)) * numbers;
      for (let k = 0; k < numbers; k++) out[k] += weight * points[point + k];
    }
  }
};

/** Values evened out over a good part of their length, so that one round's increases are not taken for the sweater being wider there. */
const evened = (values: number[]): number[] => {
  const reach = Math.ceil(values.length / 6);
  return values.map((_, index) => {
    const window = values.slice(Math.max(index - reach, 0), index + reach + 1);
    return window.reduce((sum, value) => sum + value, 0) / window.length;
  });
};

/** How a row of a surface lies about its middle: how far its points are from it, across the wearer and from front to back, as a rule and at most. */
interface Spread {
  across: number;
  deep: number;
  widest: number;
}

const spreadOf = ({ cols, points }: Surface, row: number, middle: number[]): Spread => {
  let [across, deep, widest] = [0, 0, 0];
  for (let col = 0; col < cols; col++) {
    const at = (row * cols + col) * numbers;
    const x = points[at] - middle[0];
    across += x * x;
    deep += (points[at + 2] - middle[2]) ** 2;
    widest = Math.max(widest, Math.abs(x));
  }
  return { across: Math.sqrt(across / cols), deep: Math.sqrt(deep / cols), widest };
};

/** How near the wearer's middle anything hanging beside the body comes at a height, in centimetres: as far as the body has room to widen there. */
const roomBeside = (beside: Surface[]): ((height: number) => number) => {
  /** How far up and down is looked, for a round is not level. */
  const reach = 3;
  const nearest = new Map<number, number>();
  let lowest = Infinity;
  for (const { points } of beside) {
    for (let at = 0; at < points.length; at += numbers) {
      const height = Math.round(points[at + 1]);
      lowest = Math.min(lowest, height);
      nearest.set(height, Math.min(nearest.get(height) ?? Infinity, Math.abs(points[at])));
    }
  }
  return (height) => {
    // Below the cuffs there are the hands, about where the cuffs are.
    const from = Math.max(Math.round(height), lowest + reach);
    let room = Infinity;
    for (let near = from - reach; near <= from + reach; near++) room = Math.min(room, nearest.get(near) ?? Infinity);
    return room;
  };
};

/**
 * A place down a piece as another knitting's is: the short rows on the short
 * rows, and what is above and below them on what is above and below. Their
 * share of a piece's rounds changes with the tension.
 */
const throughShortRows = (share: number, mine: [number, number] | undefined, its: [number, number] | undefined): number => {
  if (!mine || !its) return share;
  const [from, to] = [[0, ...mine, 1], [0, ...its, 1]];
  const part = share <= from[1] ? 0 : share <= from[2] ? 1 : 2;
  const span = from[part + 1] - from[part];
  return span > 0 ? to[part] + ((share - from[part]) / span) * (to[part + 1] - to[part]) : to[part];
};

/**
 * Every stitch of a knitting laid on a worn sweater: three numbers a stitch
 * by id, in centimetres. What is no stitch is where the stitch before it is.
 *
 * Most knittings laid on a size's shape measure what the size does, and then
 * a stitch goes where its place on its piece is. But the same stitches at
 * another tension make a bigger sweater or a smaller one, and drawing that is
 * the whole point of comparing the two. So:
 *
 * - The body and the sleeves are laid by the centimetre, not by the share, so
 *   that a longer one reaches further down the body or the arm, and past the
 *   end of the shape hangs on as it was going. A deeper yoke starts them
 *   that much lower, and is itself drawn out to where they have gone, more
 *   the nearer its foot - over the skin on the way, and not through it. Under
 *   the arms they are brought back together.
 * - Where it is further round than the shape is, it stands out by as much
 *   from the middle of each row, and where it is less, it comes in - as far
 *   as the skin, and no further. But not where the pieces join, under the
 *   arms: there the body's middle and the sleeve's are to either side, and
 *   each going its own way would tear the one from the other.
 * - What stands out does not go through what hangs beside it. The body
 *   widens as far as the arms, and what is left of it hangs in front and
 *   behind; and a sleeve grows away from the body.
 *
 * All of that is of level rounds, as the shape is. Last, they are moved to
 * the spiral they are knitted in: see spiral.
 */
export const lay = (knitting: Knitting, tension: Pick<Tension, "stitchesPer10cm">, worn: Worn): Float32Array => {
  const { stitches, roundPieces } = knitting;
  const cm = cmPerUnit(tension);
  const places = placesOf(knitting);
  const out = new Float32Array(stitches.length * 3);
  const yoke = roundPieces[0];

  const pieces = Object.fromEntries(
    Object.entries(places.rounds).map(([piece, rounds]) => {
      const surface = worn[piece];
      if (!surface) throw new Error(`the shape has no ${piece}`);
      const { rows, cols, points } = surface;
      const short = shortRowsOf(places, piece);
      const last = Math.max(rounds.length - 1, 1);
      const middles = Array.from({ length: rows }, (_, row) => {
        const sum = [0, 0, 0];
        for (let col = 0; col < cols; col++) for (let axis = 0; axis < 3; axis++) sum[axis] += points[(row * cols + col) * numbers + axis] / cols;
        return sum;
      });
      const spreads = middles.map((middle, row) => spreadOf(surface, row, middle));
      // To which side of the wearer it hangs: neither, if it goes round them.
      const aside = middles.every(([x], row) => Math.abs(x) > spreads[row].widest) ? Math.sign(middles[0][0]) : 0;
      return [piece, { surface, last, short, middles, spreads, aside, ...measure(knitting, rounds, cm) }];
    }),
  );
  const room = roomBeside(Object.values(pieces).filter(({ aside }) => aside !== 0).map(({ surface }) => surface));
  const deeper = pieces[yoke].length - pieces[yoke].surface.length;
  /** How far down a piece's shape a share of the way down the piece is laid, as a share of the shape: less than none, or more than all, off its ends. */
  const laidAt = (piece: string, share: number): number => {
    const { surface, length, short } = pieces[piece];
    return piece === yoke ? throughShortRows(share, short, surface.short) : (share * length + deeper) / surface.length;
  };
  /**
   * How much wider each round is drawn than its shape is where it is laid,
   * and how much deeper from front to back, for it to be as much further
   * round as it should. The two are the same, but where something hangs
   * beside it: then it is as wide as there is room for, and the rest deeper.
   */
  const growth = Object.fromEntries(
    Object.entries(pieces).map(([piece, { surface, around, last, middles, spreads, aside }]) => {
      const further = evened(around.map((value, index) => value / along(surface.around, laidAt(piece, index / last))));
      if (piece === yoke || aside !== 0) return [piece, { wide: further, deep: further }];
      const rowAt = (index: number) => Math.round(Math.min(Math.max(laidAt(piece, index / last), 0), 1) * (surface.rows - 1));
      const wide = further.map((by, index) => {
        if (by <= 1) return by;
        const down = laidAt(piece, index / last);
        const row = rowAt(index);
        const height = middles[row][1] - Math.max(down - 1, 0) * surface.length;
        return Math.min(by, Math.max(room(height) / spreads[row].widest, 1));
      });
      const evenly = evened(wide);
      const deep = further.map((by, index) => {
        const { across, deep: from } = spreads[rowAt(index)];
        return by <= 1 ? by : Math.sqrt(by * by * (across * across + from * from) - (evenly[index] * across) ** 2) / from;
      });
      return [piece, { wide: evenly, deep: evened(deep) }];
    }),
  );

  const read = new Float64Array(numbers);
  const from = new Float64Array(3);
  for (const stitch of stitches) {
    const { id } = stitch;
    const piece = places.pieceOf[id];
    if (piece === undefined) continue;
    const { surface, last, length, middles, spreads, aside } = pieces[piece];
    const share = places.down[id] / last;
    const down = laidAt(piece, share);
    readAt(surface, down, places.round[id], read);
    // Out from the middle of its row, or in: none of it at the join, all of it a hand's breadth on.
    const at = Math.min(Math.max(down, 0), 1) * (surface.rows - 1);
    const row = Math.min(Math.floor(at), Math.max(surface.rows - 2, 0));
    const next = Math.min(row + 1, surface.rows - 1);
    for (let axis = 0; axis < 3; axis++) from[axis] = read[axis] - (middles[row][axis] + (middles[next][axis] - middles[row][axis]) * (at - row));
    const far = Math.hypot(from[0], from[1], from[2]) || 1;
    const fromJoin = Math.min(Math.max(piece === yoke ? ((1 - share) * length) / yokeJoin : (share * length) / join, 0), 1);
    // No further in than the skin.
    const least = -Math.max(read[3], 0) / far;
    const wide = Math.max(along(growth[piece].wide, share) - 1, least);
    const deep = Math.max(along(growth[piece].deep, share) - 1, least);
    out[id * 3] = read[0] + fromJoin * (wide * from[0] + aside * Math.max(wide, 0) * (spreads[row].widest + (spreads[next].widest - spreads[row].widest) * (at - row)));
    out[id * 3 + 1] = read[1] + fromJoin * wide * from[1];
    out[id * 3 + 2] = read[2] + fromJoin * deep * from[2];
    // Off either end of the shape, on the way its rows there were going.
    const off = piece === yoke ? 0 : (down - Math.min(Math.max(down, 0), 1)) * surface.length;
    if (off === 0) continue;
    const here = middles[off > 0 ? surface.rows - 1 : Math.min(4, surface.rows - 1)];
    const before = middles[off > 0 ? Math.max(surface.rows - 5, 0) : 0];
    const pace = off / (Math.hypot(here[0] - before[0], here[1] - before[1], here[2] - before[2]) || 1);
    for (let axis = 0; axis < 3; axis++) out[id * 3 + axis] += pace * (here[axis] - before[axis]);
  }

  if (Math.abs(deeper) > 0.2) {
    /*
     * Under each arm, the sleeve and the body brought back together: started
     * lower, the one is further along the arm and the other further down the
     * side, and there would be a hole between them. Each goes half way, less
     * the further from there it is, down it and round it.
     */
    const movedAt = (piece: string, turn: number): number[] => {
      const { surface } = pieces[piece];
      const id = places.rounds[piece][0].reduce((best, one) => (Math.abs(nearestTurn(places.round[one] - turn)) < Math.abs(nearestTurn(places.round[best] - turn)) ? one : best));
      readAt(surface, 0, places.round[id], read);
      return [0, 1, 2].map((axis) => out[id * 3 + axis] - read[axis]);
    };
    const around = Object.keys(pieces).find((piece) => piece !== yoke && pieces[piece].aside === 0);
    for (const sleeve of Object.keys(pieces).filter((piece) => pieces[piece].aside !== 0)) {
      // Not where they start higher, in under the arm, where there is no hole to close.
      if (around === undefined || deeper < 0) break;
      // Where on the body the sleeve's rounds begin, which is under the arm.
      const { points, cols } = pieces[around].surface;
      const under = pieces[sleeve].surface.points;
      const apart = (col: number) => Math.hypot(...[0, 1, 2].map((axis) => points[col * numbers + axis] - under[axis]));
      const turns: Record<string, number> = { [sleeve]: 0, [around]: Array.from({ length: cols }, (_, col) => col).reduce((best, col) => (apart(col) < apart(best) ? col : best)) / cols };
      const [mine, its] = [movedAt(sleeve, 0), movedAt(around, turns[around])];
      for (const { id } of stitches) {
        const piece = places.pieceOf[id];
        if (piece !== sleeve && piece !== around) continue;
        const { length, last, around: widths } = pieces[piece];
        const share = places.down[id] / last;
        const far = Math.hypot(share * length, nearestTurn(places.round[id] - turns[piece]) * along(widths, share)) / join;
        if (far >= 1) continue;
        const half = ((1 - far * far) ** 2 * (piece === sleeve ? 1 : -1)) / 2;
        for (let axis = 0; axis < 3; axis++) out[id * 3 + axis] += half * (its[axis] - mine[axis]);
      }
    }

    /* The yoke's foot, drawn to where the pieces worked out of it now begin: to each, a round above it, as it was on the shape. */
    const { last } = pieces[yoke];
    const started = new Float64Array(numbers);
    const pulls = new Map<number, { round: number; by: number[] }>();
    for (const stitch of stitches) {
      const piece = places.pieceOf[stitch.id];
      if (piece === undefined || piece === yoke) continue;
      for (const below of worksInto(stitch)) {
        if (places.pieceOf[below] !== yoke || pulls.has(below)) continue;
        readAt(pieces[piece].surface, 0, places.round[stitch.id], started);
        pulls.set(below, { round: places.round[below], by: [0, 1, 2].map((axis) => out[stitch.id * 3 + axis] - started[axis]) });
      }
    }
    const outOfSkin = skinUnder(worn);
    const foot = [...pulls.values()].sort((a, b) => a.round - b.round);
    // Evened round the foot, where one piece's go gives way to the next's: only a little where they have been brought together.
    const steps = deeper < 0 ? 48 : 144;
    const reach = 2 / steps;
    const pull = Array.from({ length: steps }, (_, step) => {
      const near = foot.filter(({ round }) => Math.abs(nearestTurn(round - step / steps)) <= reach);
      return [0, 1, 2].map((axis) => near.reduce((sum, { by }) => sum + by[axis], 0) / Math.max(near.length, 1));
    });
    for (const stitch of stitches) {
      if (places.pieceOf[stitch.id] !== yoke) continue;
      const share = Math.min(places.down[stitch.id] / last, 1);
      const at = places.round[stitch.id] * steps;
      const low = Math.floor(at) % steps;
      const t = at - Math.floor(at);
      for (let axis = 0; axis < 3; axis++) out[stitch.id * 3 + axis] += share * share * (pull[low][axis] * (1 - t) + pull[(low + 1) % steps][axis] * t);
      // Straight down is through the chest, where it comes forward: over it, then. Not up, where the tops of the other pieces are under the skin with it, and would be left there.
      if (deeper > 0) outOfSkin(out, stitch.id);
    }
  }

  spiralled(knitting, places, out);

  for (const stitch of stitches) if (stitch.id > 0 && places.pieceOf[stitch.id] === undefined) out.copyWithin(stitch.id * 3, stitch.id * 3 - 3, stitch.id * 3);
  out.copyWithin(0, 3, 6);
  return out;
};
