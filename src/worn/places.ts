import { adjacentStitchDistance } from "../constants";
import type { Knitting } from "../pattern/knitting";
import { before, isFabric, isMakeOne, worksInto } from "../pattern/Stitch";

/**
 * Where each stitch is on its piece of the sweater, whatever the tension: how
 * far down it, and how far round.
 *
 * Down it is counted in whole rounds from the piece's first, a short row
 * between the whole rounds either side of it: counted in rows, the short rows
 * across the back would push the front's rounds after them as far down as
 * the back's, and leave a gap there. And short rows share the way between
 * their two rounds column by column, so that where only a few of them pass,
 * near their turns, those few are spread over all of it. A stitch made on one
 * was worked into nothing, and is as far down as the one it was made beside.
 *
 * Round it is from 0 to 1 from where the piece's rounds begin, by the stitch
 * each was worked into, eased towards its own share of its round. Straight
 * from its place in its round, a round whose increases are bunched together
 * would move every stitch after them round at once, and a stitch would stand
 * apart from the one it was worked into.
 */
export interface Places {
  /** By id; NaN for what is no stitch of the fabric. */
  down: Float32Array;
  round: Float32Array;
  /** The whole rounds of each piece, in order, each as its fabric's ids. */
  rounds: Record<string, number[][]>;
  /** The piece each stitch is in, by id. */
  pieceOf: (string | undefined)[];
}

/** How much of a piece, as a share of its rounds, it takes a stitch to come from where it was worked to its share of the round. */
const easing = 0.08;

const wrapped = (turn: number) => turn - Math.floor(turn);
const nearest = (turn: number) => turn - Math.round(turn);

export const placesOf = (knitting: Knitting): Places => {
  const { stitches, roundPieces, roundKinds } = knitting;
  const down = new Float32Array(stitches.length).fill(NaN);
  const round = new Float32Array(stitches.length).fill(NaN);
  const pieceOf = new Array<string | undefined>(stitches.length);
  const roundOf = new Int32Array(stitches.length).fill(-1);
  const fabric = knitting.rounds.map((ids) => ids.filter((id) => isFabric(stitches[id])));
  const whole = fabric.map((ids, index) => ids.length > 0 && (roundKinds[index] ?? "round") === "round");
  const rounds: Places["rounds"] = {};
  fabric.forEach((ids, index) => {
    for (const id of ids) {
      roundOf[id] = index;
      pieceOf[id] = roundPieces[index];
    }
    if (whole[index]) (rounds[roundPieces[index]] ??= []).push(ids);
  });

  /* Down: the whole rounds one after another, and what is between them shared out. */
  const counted: Record<string, number> = {};
  for (let index = 0; index < fabric.length; index++) {
    const piece = roundPieces[index];
    if (whole[index]) {
      const row = (counted[piece] = (counted[piece] ?? -1) + 1);
      for (const id of fabric[index]) down[id] = row;
      continue;
    }
    // A run of short rows, or a piece's last part of a round, which nothing follows.
    let end = index;
    while (end < fabric.length && !whole[end] && roundPieces[end] === piece) end++;
    const from = counted[piece] ?? -1;
    const followed = end < fabric.length && roundPieces[end] === piece;
    for (let row = index; row < end; row++) {
      for (const id of fabric[row]) down[id] = from + (followed ? (row - index + 1) / (end - index + 1) : row - index + 1);
    }
    if (followed) {
      for (const id of fabric[end]) {
        const column: number[] = [];
        for (let at: number | undefined = id; at !== undefined; ) {
          // One made is in the column of the one it was made beside.
          const beside: number | undefined = isMakeOne(stitches[at]) ? before(stitches[at], 0) : at;
          at = beside === undefined ? undefined : worksInto(stitches[beside]).find((below) => roundOf[below] >= index && roundOf[below] < end);
          if (at !== undefined) column.push(at);
        }
        column.forEach((below, k) => (down[below] = from + (column.length - k) / (column.length + 1)));
      }
    }
    index = end - 1;
  }

  /* Round: over what each was worked into, and what was worked into nothing between its neighbours. */
  const overParents = (id: number): number => {
    let [x, y] = [0, 0];
    for (const below of worksInto(stitches[id])) {
      if (Number.isNaN(round[below]) || pieceOf[below] !== pieceOf[id]) continue;
      x += Math.cos(2 * Math.PI * round[below]);
      y += Math.sin(2 * Math.PI * round[below]);
    }
    return x || y ? wrapped(Math.atan2(y, x) / (2 * Math.PI)) : NaN;
  };
  fabric.forEach((ids, index) => {
    const count = ids.length;
    const over = ids.map(overParents);
    if (!whole[index]) {
      ids.forEach((id, k) => {
        round[id] = over[k];
        if (!Number.isNaN(over[k])) return;
        const previous = k > 0 ? round[ids[k - 1]] : 0;
        const next = over.findIndex((place, at) => at > k && !Number.isNaN(place));
        round[id] = next === -1 ? previous : wrapped(previous + nearest(over[next] - previous) / (next - k + 1));
      });
      return;
    }
    const known = [...over.keys()].filter((k) => !Number.isNaN(over[k]));
    if (known.length === 0) {
      ids.forEach((id, k) => (round[id] = (k + 0.5) / count));
      return;
    }
    // One run of places, rising all the way round.
    const run = new Float64Array(count);
    known.forEach((k, nth) => (run[k] = nth === 0 ? over[k] : run[known[nth - 1]] + nearest(over[k] - run[known[nth - 1]])));
    known.forEach((k, nth) => {
      const wraps = nth + 1 === known.length;
      const until = wraps ? known[0] + count : known[nth + 1];
      const to = wraps ? run[known[0]] + 1 : run[until];
      for (let between = k + 1; between < until; between++) {
        run[between % count] = run[k] + ((between - k) / (until - k)) * (to - run[k]) - (between >= count ? 1 : 0);
      }
    });
    const ease = Math.min(1, 1 / (easing * rounds[roundPieces[index]].length));
    ids.forEach((id, k) => (round[id] = wrapped(run[k] + ease * nearest((k + 0.5) / count - run[k]))));
  });
  return { down, round, rounds, pieceOf };
};

/** How far round each of a piece's whole rounds is, and how far down the piece is, in centimetres. */
export const measure = ({ stitches, roundHeight }: Knitting, rounds: number[][], cm: number) => ({
  around: rounds.map((ids) => ids.reduce((sum, id) => sum + (stitches[id].width ?? adjacentStitchDistance), 0) * cm),
  length: rounds.slice(1).reduce((sum, ids) => sum + (stitches[ids[0]].rise ?? roundHeight), 0) * cm,
});

/** Where a piece's short rows are down it, if it has any. */
export const shortRowsOf = (places: Places, piece: string): [number, number] | undefined => {
  const last = places.rounds[piece].length - 1;
  for (let id = 0; id < places.down.length; id++) {
    const down = places.down[id];
    if (places.pieceOf[id] === piece && down < last && down % 1 !== 0) return [Math.floor(down) / last, Math.ceil(down) / last];
  }
  return undefined;
};
