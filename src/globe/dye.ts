import { HEIGHT, WIDTH, Yarn } from "./earth";
import { type Fabric, fine } from "./fabric";
import type { Mat3 } from "./turn";

/*
 * Each stitch's yarn, for an Earth turned inside a jumper: the rules, each its
 * own function, and paint, which is all of them. Fast enough for every frame
 * of a drag - a hundred thousand stitches in a few milliseconds.
 */

/**
 * A hair past the edge of a cell, as parts of one: a millimetre or two of the
 * Earth. A jumper is full of stitches that look exactly along the edge between
 * two cells - every one level with the underarms is on the equator - and which
 * side of it one falls should not turn on the last place of a device's sines.
 */
const HAIR = 1e-7;

/** The Earth under each of some directions, turned: the point it meets, looked up. */
const lookUp = (dir: Float32Array, turned: Mat3, cells: Uint8Array, out: Uint8Array): Uint8Array => {
  const m = turned.map((x) => Math.round(x * 2 ** 30) / 2 ** 30);
  const toRow = HEIGHT / Math.PI;
  const toCol = WIDTH / (2 * Math.PI);
  for (let i = 0, n = out.length; i < n; i++) {
    const x = dir[i * 3];
    const y = dir[i * 3 + 1];
    const z = dir[i * 3 + 2];
    const up = m[6] * x + m[7] * y + m[8] * z;
    const lat = Math.asin(up > 1 ? 1 : up < -1 ? -1 : up);
    const lon = Math.atan2(m[3] * x + m[4] * y + m[5] * z, m[0] * x + m[1] * y + m[2] * z);
    let row = Math.floor((Math.PI / 2 - lat) * toRow + HAIR);
    if (row >= HEIGHT) row = HEIGHT - 1;
    let col = Math.floor((lon + Math.PI) * toCol + HAIR);
    if (col >= WIDTH) col -= WIDTH;
    out[i] = cells[row * WIDTH + col];
  }
  return out;
};

/*
 * What the neck's edge and the hem's take their yarn from: the Arctic, and the
 * hole in the globe the hem goes round - points spread evenly over the cap
 * within 23.44 degrees of each pole, the Arctic circle's and the Antarctic's.
 */
const POINTS = 4096;
const cap = (sign: 1 | -1): Float32Array => {
  const edge = Math.sin((66.56 * Math.PI) / 180);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const dir = new Float32Array(POINTS * 3);
  for (let k = 0; k < POINTS; k++) {
    const z = edge + ((1 - edge) * (k + 0.5)) / POINTS;
    const r = Math.sqrt(1 - z * z);
    dir.set([fine(r * Math.cos(k * golden)), fine(r * Math.sin(k * golden)), fine(sign * z)], k * 3);
  }
  return dir;
};
let caps: { north: Float32Array; south: Float32Array } | undefined;

const count = (yarns: Uint8Array): number[] => {
  const out = [0, 0, 0, 0];
  for (const yarn of yarns) out[yarn]++;
  return out;
};
const commonest = (counts: number[]): number => counts.indexOf(Math.max(...counts));

/**
 * Each edge in one yarn, in place: the one the Earth puts under most of it.
 *
 * Except that the neck and the hem go round a hole, and are the colour of what
 * would be in it. The neck's is the commonest within the Arctic circle of the
 * jumper's own pole, whatever of that the yoke covers. The hem's is the
 * commonest over the hem and over its own pole's cap, each counting for half -
 * so the hem of an Earth with its ice is the ice's, though the ice only just
 * reaches the rib. The cuffs are left to themselves.
 */
const oneYarnAnEdge = (fabric: Pick<Fabric, "edge" | "edges">, yarns: Uint8Array, turned: Mat3, cells: Uint8Array): void => {
  const { edge, edges } = fabric;
  if (edges.length === 0) return;
  const counts = edges.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < yarns.length; i++) if (edge[i] >= 0) counts[edge[i]][yarns[i]]++;
  caps ??= { north: cap(1), south: cap(-1) };
  const over = (dir: Float32Array) => count(lookUp(dir, turned, cells, new Uint8Array(POINTS)));
  const chosen = edges.map((piece, e) => {
    if (piece === "yoke") return commonest(over(caps!.north));
    if (piece !== "body") return commonest(counts[e]);
    const total = counts[e].reduce((a, b) => a + b, 0);
    return commonest(over(caps!.south).map((n, yarn) => n / POINTS + counts[e][yarn] / total));
  });
  for (let i = 0; i < yarns.length; i++) if (edge[i] >= 0) yarns[i] = chosen[edge[i]];
};

/**
 * Kept to Fair Isle's two yarns a round, in place: the sea and one other.
 *
 * The desert is knitted as land: with four yarns to choose two from, the sand
 * takes the desert belts' rounds from the green and breaks up the continents.
 * The sea stays the sea and the land the land; only the ice changes. Ice that
 * shares no round with land stays ice - Antarctica round the hem, in rounds of
 * its own - and ice that does is knitted as land, a sheet at a time and never
 * a round at a time, which would stripe it: rounds are taken together where
 * ice runs from one into the next, stitch into stitch, and all their ice is
 * knitted as land if any of them has land in it. An edge keeps its yarn.
 */
const twoARound = ({ round, rounds, below, edge }: Pick<Fabric, "round" | "rounds" | "below" | "edge">, yarns: Uint8Array): void => {
  const parent = Int32Array.from({ length: rounds }, (_, r) => r);
  const find = (r: number) => {
    while (parent[r] !== r) r = parent[r] = parent[parent[r]];
    return r;
  };
  const land = new Uint8Array(rounds);
  for (let i = 0; i < yarns.length; i++) {
    if (yarns[i] === Yarn.Desert) yarns[i] = Yarn.Land;
    if (edge[i] >= 0) continue;
    if (yarns[i] === Yarn.Land) land[round[i]] = 1;
    const j = below[i];
    if (yarns[i] !== Yarn.Ice || j < 0 || edge[j] >= 0 || yarns[j] !== Yarn.Ice) continue;
    const a = find(round[i]);
    const b = find(round[j]);
    if (a !== b) parent[Math.max(a, b)] = Math.min(a, b);
  }
  const green = new Uint8Array(rounds);
  for (let r = 0; r < rounds; r++) if (land[r]) green[find(r)] = 1;
  for (let i = 0; i < yarns.length; i++) if (yarns[i] === Yarn.Ice && edge[i] < 0 && green[find(round[i])]) yarns[i] = Yarn.Land;
};

/** How many rounds are knitted in more than two yarns. */
export const crowdedRounds = ({ round, rounds }: Pick<Fabric, "round" | "rounds">, yarns: Uint8Array): number => {
  const seen = new Uint8Array(rounds);
  for (let i = 0; i < yarns.length; i++) seen[round[i]] |= 1 << yarns[i];
  let crowded = 0;
  for (const bits of seen) if ((bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1) + ((bits >> 3) & 1) > 2) crowded++;
  return crowded;
};

/** The yarn each stitch is in, for the Earth's cells turned: each edge in one, and kept to two a round if asked. */
export const paint = (fabric: Fabric, turned: Mat3, cells: Uint8Array, two: boolean, out = new Uint8Array(fabric.ids.length)): Uint8Array => {
  lookUp(fabric.dir, turned, cells, out);
  oneYarnAnEdge(fabric, out, turned, cells);
  if (two) twoARound(fabric, out);
  return out;
};
