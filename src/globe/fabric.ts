import type { Knitting } from "../pattern/knitting";
import { type Stitch, isFabric, isMakeOne, seen, worksInto } from "../pattern/Stitch";
import { type Division, respread, uniform } from "../pattern/respread";
import type { Hang } from "./hangs";
import { latitudes } from "./latitudes";
import { polarFoot } from "./foot";

/**
 * A jumper as something to lay a globe on: which way each of its stitches
 * looks, before the globe is turned, and what of the knitting decides how it
 * takes the globe's colours - which round a stitch is in, and which rib.
 *
 * A hat's stitches look the way they face from the middle of the head. A
 * jumper's can't be read off its shape like that, because its sleeves stick
 * out sideways: every stitch of an arm is in much the same direction from the
 * middle of the chest, so an arm would be one smear of one place. So the globe
 * is laid on the fabric instead, which is what the knitter knits anyway:
 *
 * - **Round the jumper**, a stitch's longitude is where its column comes from
 *   at the neck, as seen from above. A stitch worked into another stays over
 *   it; one made between two pushes its neighbours aside over a few
 *   centimetres (pattern/respread), and each round is evened out a little.
 *   The middle of the front is 0, and longitude grows the way the rounds run,
 *   left to right as the jumper is seen from outside.
 * - **Up and down it**, latitude keeps shapes true: the yoke is the northern
 *   hemisphere, the dividing round its equator, the body and the sleeves the
 *   southern, with the South Pole round every hem and cuff. See latitudes and
 *   foot. The sleeves take the longitudes that are over the shoulders, the
 *   body the rest, and under each arm the map is cut: the body's underarm and
 *   the sleeve's picked-up stitches carry on the longitudes beside them rather
 *   than squeezing the sleeve's into a few stitches.
 */
export interface Fabric {
  /** The stitches of its fabric - not its steps - by id, in the order they are worked. */
  ids: Int32Array;
  /** Which way each looks in the jumper's own frame, three numbers a stitch: see turn. */
  dir: Float32Array;
  /** How far round the jumper each is, by where its column comes from at the neck: 0 at the middle of the back, to 1. */
  turn: Float64Array;
  /** The round each is in, of the knitting's from the seam, and how many of those there are. */
  round: Int32Array;
  rounds: number;
  /** The stitch each is worked into, by its place in `ids`: none, -1. */
  below: Int32Array;
  /** The edge each is part of - the neck's rib, the hem's, a cuff's - or -1. See edgesOf. */
  edge: Int32Array;
  /** Where each edge is, by its number. */
  edges: string[];
  /** The piece each round is in, and whether it is a short row: some of a round, worked back and forth. */
  pieces: string[];
  short: boolean[];
  /** 1 for a stitch that is a plain knit whichever way up the jumper is knitted: see plainOf. */
  plain: Uint8Array;
}

const wrap = (u: number) => u - Math.floor(u);
/** The middle of some places round a circle, as parts of a turn. */
const meanTurn = (us: number[]): number => {
  if (us.length === 1) return us[0];
  let x = 0;
  let y = 0;
  for (const u of us) {
    x += Math.cos(2 * Math.PI * u);
    y += Math.sin(2 * Math.PI * u);
  }
  return wrap(Math.atan2(y, x) / (2 * Math.PI));
};

/**
 * How finely a direction is kept: a millionth of the globe's radius or so, a
 * few metres. Every device then lays a globe on a jumper stitch for stitch the
 * same, though their sines and logarithms may differ in the last place. Nor
 * is there a nought below nought, which would be the other side of the date line.
 */
const FINE = 2 ** 20;
export const fine = (x: number) => Math.round(x * FINE) / FINE + 0;

/** Lay out a knitting, knitted from the neck down, given the centimetres in one of its units and how it hangs: so that shapes keep true, or `areas` do. See latitudes. */
export const fabricOf = (knitting: Knitting, cmPerUnit: number, hang?: Hang, areas = false): Fabric => {
  const { stitches, rounds, roundPieces, roundKinds, roundHeight } = knitting;
  const N = stitches.length;
  const turn = new Float64Array(N).fill(NaN);
  const roundOf = new Int32Array(N).fill(-1);

  // The yoke's division of the way round, from the cast-on: see respread.
  let B: Division | undefined;
  rounds.forEach((round, r) => {
    const fab = round.filter((id) => isFabric(stitches[id]));
    if (fab.length === 0) return;
    fab.forEach((id) => (roundOf[id] = r));
    if (roundPieces[r] === "yoke" && (roundKinds[r] ?? "round") === "round") {
      const made = fab.map((id) => isMakeOne(stitches[id]));
      B = B === undefined ? uniform(fab.length) : evenOut(respread(B, made));
      fab.forEach((id, i) => (turn[id] = wrap((B![i] + B![i + 1]) / 2)));
      return;
    }
    // Anything else - a short row, the body, a sleeve - stands over what it is worked into.
    fab.forEach((id) => {
      const parents = worksInto(stitches[id]).filter((p) => Number.isFinite(turn[p]));
      if (parents.length) turn[id] = meanTurn(parents.map((p) => turn[p]));
    });
    fillRound(fab, turn);
  });
  if (!B) throw new Error("a jumper needs a yoke for a globe to be laid on it");

  const ids: number[] = [];
  for (let id = 0; id < N; id++) if (roundOf[id] >= 0) ids.push(id);
  const n = ids.length;
  const index = new Int32Array(N).fill(-1);
  ids.forEach((id, i) => (index[id] = i));
  const { edge, edges } = edgesOf(knitting, index, n);

  const lonOf = (id: number) => (turn[id] - 0.5) * 360;
  const lats = latitudes(knitting, lonOf, cmPerUnit, hang, areas);
  const round = Int32Array.from(ids, (id) => roundOf[id]);
  const D = Math.PI / 180;
  const lat = polarFoot(
    Float64Array.from(ids, (id) => Math.max(-90, Math.min(90, lats[id])) * D),
    { round, pieceOf: (r) => roundPieces[r], edge },
    roundHeight * cmPerUnit,
  );
  const dir = new Float32Array(n * 3);
  const below = new Int32Array(n).fill(-1);
  ids.forEach((id, i) => {
    const lon = lonOf(id) * D;
    dir[i * 3] = fine(Math.cos(lat[i]) * Math.cos(lon));
    dir[i * 3 + 1] = fine(Math.cos(lat[i]) * Math.sin(lon));
    dir[i * 3 + 2] = fine(Math.sin(lat[i]));
    const parent = worksInto(stitches[id]).find((p) => index[p] >= 0);
    if (parent !== undefined) below[i] = index[parent];
  });
  return { ids: Int32Array.from(ids), dir, turn: Float64Array.from(ids, (id) => turn[id]), round, rounds: rounds.length, below, edge, edges, pieces: roundPieces, short: rounds.map((_, r) => (roundKinds[r] ?? "round") !== "round"), plain: plainOf(knitting, index, edge) };
};

/**
 * The stitches that are plain knits, whichever way up the jumper is knitted:
 * what can have a bead slid onto it, or be the only one of its yarn. Not an
 * increase or a decrease, nor one of an edge or a short row, nor any that is
 * one of those from the bottom up: a stitch under one made, which is taken in
 * with it there; a stitch taken in by a decrease, which is made there; and
 * two either side of one made, as straight after the short rows, where stitches
 * are made close together, their decreases there are passed along the round.
 */
const plainOf = ({ stitches, rounds, roundKinds }: Knitting, index: Int32Array, edge: Int32Array): Uint8Array => {
  const plain = new Uint8Array(edge.length);
  const whole = rounds.map((round) => round.filter((id) => index[id] >= 0));
  whole.forEach((round, r) => {
    if ((roundKinds[r] ?? "round") !== "round") return;
    for (const id of round) if (stitches[id].type === "k1" && edge[index[id]] < 0) plain[index[id]] = 1;
  });
  const none = (id: number) => {
    if (index[id] >= 0) plain[index[id]] = 0;
  };
  for (const round of whole) {
    const n = round.length;
    round.forEach((id, i) => {
      if (isMakeOne(stitches[id]))
        for (const away of [-2, -1, 1, 2]) {
          const near = round[(i + away + n) % n];
          none(near);
          if (Math.abs(away) === 1) worksInto(stitches[near]).forEach(none);
        }
      const taken = worksInto(stitches[id]);
      if (taken.length > 1) taken.forEach(none);
    });
  }
  return plain;
};

/**
 * The edges of a jumper that are each knitted in one yarn: every rib - the
 * neck's, the hem's, each cuff's - with the cast-on before it and the bind-off
 * after; and, where the neck has none, its cast-on alone. A rib of stranded
 * colours has no give in it, and an edge cast on in three yarns is no edge.
 */
const edgesOf = ({ stitches, rounds, roundPieces }: Knitting, index: Int32Array, n: number) => {
  const edge = new Int32Array(n).fill(-1);
  const edges: string[] = [];
  const isPurl = (stitch: Stitch) => isFabric(stitch) && ["p1", "bindOffPurl"].includes(seen(stitch));
  const ribbed = rounds.map((round) => round.some((id) => isPurl(stitches[id])));
  // Whether the last round was in an edge, and that edge goes on.
  let on = false;
  rounds.forEach((round, r) => {
    const fab = round.filter((id) => isFabric(stitches[id]));
    if (!fab.length) return;
    const castOn = fab.every((id) => stitches[id].type === "castOn");
    if (!ribbed[r] && !castOn) {
      on = false;
      return;
    }
    if (!on || edges[edges.length - 1] !== roundPieces[r]) edges.push(roundPieces[r]);
    on = true;
    for (const id of fab) edge[index[id]] = edges.length - 1;
  });
  return { edge, edges };
};

/**
 * A round's division pulled a quarter of the way to even. Left to itself,
 * respread keeps a raglan's neck columns at the angle they began at and
 * crowds its new stitches into the lines - true to the fabric seen from
 * above, but a map drawn on it would be squeezed into the middle of each
 * panel. Evened out a little each round, every stitch of a round covers
 * about as much of the world as the next, and a column still never jumps.
 */
const EVEN = 0.25;
const evenOut = (B: Division): Division => {
  const n = B.length - 1;
  return B.map((b, i) => b * (1 - EVEN) + (B[0] + i / n) * EVEN);
};

/**
 * The stitches of a round worked into nothing - an underarm cast on, a
 * sleeve's picked-up stitches - given places round the jumper from their
 * neighbours. A gap about as wide as the stitches in it is shared out between
 * them; a wider one - the sleeve's longitudes, seen from the body's underarm,
 * or the rest of the world, seen from a sleeve's - is not theirs to show, and
 * each half of them carries on from the stitches its side.
 */
const fillRound = (fab: number[], turn: Float64Array) => {
  const n = fab.length;
  const known = fab.map((id) => Number.isFinite(turn[id]));
  const first = known.indexOf(true);
  if (first < 0) {
    fab.forEach((id, i) => (turn[id] = (i + 0.5) / n));
    return;
  }
  // The usual step between neighbours known on both sides.
  const steps: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (!known[i] || !known[j]) continue;
    const d = wrap(turn[fab[j]] - turn[fab[i]]);
    if (d < 0.5) steps.push(d);
  }
  steps.sort((a, b) => a - b);
  const step = steps.length ? steps[Math.floor(steps.length / 2)] : 1 / n;
  for (let k = 1; k < n; k++) {
    const i = (first + k) % n;
    if (known[i]) continue;
    // A run of unknowns, between a known before and a known after.
    let length = 1;
    while (!known[(i + length) % n]) length++;
    const before = turn[fab[(i - 1 + n) % n]];
    const after = turn[fab[(i + length) % n]];
    const gap = wrap(after - before);
    for (let m = 0; m < length; m++) {
      const id = fab[(i + m) % n];
      if (gap <= (length + 1) * step * 2.5) turn[id] = wrap(before + (gap * (m + 1)) / (length + 1));
      else turn[id] = m < length / 2 ? wrap(before + step * (m + 1)) : wrap(after - step * (length - m));
    }
    k += length - 1;
  }
};
