import { cmPerUnit } from "../constants";
import type { Tension } from "../pattern/design";
import type { Knitting } from "../pattern/knitting";
import { measure, placesOf, shortRowsOf } from "./places";
import { type Worn, numbers } from "./worn";

/** How far apart a surface's points are, in centimetres: its columns, and no more of them than `most`, and its rows. */
const columns = { most: 96, apart: 1.5 };
const rowsApart = 1.2;

/**
 * The surfaces of a settled knitting. `positions` is where each stitch came
 * to rest, three numbers a stitch by id; `clearOf` says how far a point of a
 * piece is from the skin under it.
 */
export const surfacesOf = (
  knitting: Knitting,
  tension: Pick<Tension, "stitchesPer10cm">,
  positions: ArrayLike<number>,
  clearOf: (piece: string, x: number, y: number, z: number) => number,
): Worn => {
  const cm = cmPerUnit(tension);
  const places = placesOf(knitting);
  const worn: Worn = {};
  for (const [piece, rounds] of Object.entries(places.rounds)) {
    const { around, length } = measure(knitting, rounds, cm);
    const cols = Math.min(columns.most, Math.ceil(Math.max(...around) / columns.apart));
    /*
     * A row every so often down it. But a piece with short rows has a row for
     * every whole round, since they rise two or three centimetres across the
     * back between two of those, and fewer rows would spread that rise over
     * the rounds either side.
     */
    const short = shortRowsOf(places, piece);
    const rows = short ? rounds.length : Math.min(rounds.length, Math.ceil(length / rowsApart) + 1);
    /** A round read at evenly spaced places. */
    const read = (ids: number[]): Float64Array => {
      const sorted = [...ids].sort((a, b) => places.round[a] - places.round[b]);
      const out = new Float64Array(cols * 3);
      let next = 0;
      for (let col = 0; col < cols; col++) {
        const want = col / cols;
        while (next < sorted.length && places.round[sorted[next]] <= want) next++;
        const before = sorted[(next + sorted.length - 1) % sorted.length];
        const after = sorted[next % sorted.length];
        const from = places.round[before] - (next === 0 ? 1 : 0);
        const to = places.round[after] + (next === sorted.length ? 1 : 0);
        const share = to > from ? (want - from) / (to - from) : 0;
        for (let axis = 0; axis < 3; axis++) {
          out[col * 3 + axis] = positions[before * 3 + axis] * (1 - share) + positions[after * 3 + axis] * share;
        }
      }
      return out;
    };
    const points = new Float32Array(rows * cols * numbers);
    const aroundRow: number[] = [];
    for (let row = 0; row < rows; row++) {
      const at = rows > 1 ? (row / (rows - 1)) * (rounds.length - 1) : 0;
      const low = Math.min(Math.floor(at + 1e-9), rounds.length - 1);
      const high = Math.min(low + 1, rounds.length - 1);
      const share = Math.max(at - low, 0);
      const [a, b] = [read(rounds[low]), read(rounds[high])];
      for (let col = 0; col < cols; col++) {
        const [x, y, z] = [0, 1, 2].map((axis) => a[col * 3 + axis] * (1 - share) + b[col * 3 + axis] * share);
        points.set([x, y, z, Math.max(clearOf(piece, x, y, z), 0)], (row * cols + col) * numbers);
      }
      aroundRow.push(Math.round((around[low] * (1 - share) + around[high] * share) * 10) / 10);
    }
    worn[piece] = { rows, cols, points, around: aroundRow, length: Math.round(length * 10) / 10, ...(short && { short }) };
  }
  return worn;
};
