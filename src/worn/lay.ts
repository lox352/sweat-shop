import { cmPerUnit } from "../constants";
import type { Tension } from "../pattern/design";
import type { Knitting } from "../pattern/knitting";
import { worksInto } from "../pattern/Stitch";
import { measure, placesOf, shortRowsOf } from "./places";
import { type Surface, type Worn, numbers } from "./worn";

/** How far from where the pieces join it takes one to stand as far out, or come as far in, as it would by itself: see lay. */
const join = 12;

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
 *   the nearer its foot.
 * - Where it is further round than the shape is, it stands out by as much
 *   from the middle of each row, and where it is less, it comes in - as far
 *   as the skin, and no further. But not where the pieces join, under the
 *   arms: there the body's middle and the sleeve's are to either side, and
 *   each going its own way would tear the one from the other.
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
      return [piece, { surface, last, short, middles, ...measure(knitting, rounds, cm) }];
    }),
  );
  const deeper = pieces[yoke].length - pieces[yoke].surface.length;
  /** How far down a piece's shape a share of the way down the piece is laid, as a share of the shape: less than none, or more than all, off its ends. */
  const laidAt = (piece: string, share: number): number => {
    const { surface, length, short } = pieces[piece];
    return piece === yoke ? throughShortRows(share, short, surface.short) : (share * length + deeper) / surface.length;
  };
  /** How much further round each piece is than its shape where it is laid, round by round. */
  const wider = Object.fromEntries(
    Object.entries(pieces).map(([piece, { surface, around, last }]) => [piece, evened(around.map((value, index) => value / along(surface.around, laidAt(piece, index / last))))]),
  );

  const read = new Float64Array(numbers);
  const from = new Float64Array(3);
  for (const stitch of stitches) {
    const { id } = stitch;
    const piece = places.pieceOf[id];
    if (piece === undefined) continue;
    const { surface, last, length, middles } = pieces[piece];
    const share = places.down[id] / last;
    const down = laidAt(piece, share);
    readAt(surface, down, places.round[id], read);
    // Out from the middle of its row, or in: none of it at the join, all of it a hand's breadth on.
    const at = Math.min(Math.max(down, 0), 1) * (surface.rows - 1);
    const row = Math.min(Math.floor(at), Math.max(surface.rows - 2, 0));
    const next = Math.min(row + 1, surface.rows - 1);
    for (let axis = 0; axis < 3; axis++) from[axis] = read[axis] - (middles[row][axis] + (middles[next][axis] - middles[row][axis]) * (at - row));
    const far = Math.hypot(from[0], from[1], from[2]) || 1;
    const fromJoin = Math.min(Math.max((piece === yoke ? 1 - share : share) * length, 0) / join, 1);
    const by = (fromJoin * Math.max((along(wider[piece], share) - 1) * far, -Math.max(read[3], 0))) / far;
    for (let axis = 0; axis < 3; axis++) out[id * 3 + axis] = read[axis] + by * from[axis];
    // Off either end of the shape, on the way its rows there were going.
    const off = piece === yoke ? 0 : (down - Math.min(Math.max(down, 0), 1)) * surface.length;
    if (off === 0) continue;
    const here = middles[off > 0 ? surface.rows - 1 : Math.min(4, surface.rows - 1)];
    const before = middles[off > 0 ? Math.max(surface.rows - 5, 0) : 0];
    const pace = off / (Math.hypot(here[0] - before[0], here[1] - before[1], here[2] - before[2]) || 1);
    for (let axis = 0; axis < 3; axis++) out[id * 3 + axis] += pace * (here[axis] - before[axis]);
  }

  /* The yoke's foot, drawn to where the pieces worked out of it now begin: to each, a round above it, as it was on the shape. */
  if (Math.abs(deeper) > 0.2) {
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
    const foot = [...pulls.values()].sort((a, b) => a.round - b.round);
    // Evened round the foot, where one piece's go gives way to the next's.
    const steps = 48;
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
    }
  }

  for (const stitch of stitches) if (stitch.id > 0 && places.pieceOf[stitch.id] === undefined) out.copyWithin(stitch.id * 3, stitch.id * 3 - 3, stitch.id * 3);
  out.copyWithin(0, 3, 6);
  return out;
};
