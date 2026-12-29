import type { Knitting } from "../pattern/knitting";
import { type Fabric, fine } from "./fabric";
import { polarFoot } from "./foot";
import { type Laying, type MapId, type Maps, type Table, canRepeat, mappedPieces } from "./maps";

/**
 * What a table says at a place down the piece - from 0 to 1, or a little
 * above it, where a yoke's short rows are - and a way round it, from 0 to 1.
 * The yoke's and the body's rounds go round, and a sleeve's stops at either
 * side of the underarm, where its ends are places far apart on the globe.
 */
const readTable = ({ rows, cols, dir }: Table, closed: boolean, down: number, round: number, out: Float64Array) => {
  const x = down * (rows - 1);
  const r = Math.max(0, Math.min(rows - 2, Math.floor(x)));
  const w = x - r;
  const y = closed ? round * cols - 0.5 : round * (cols - 1);
  const c = closed ? Math.floor(y) : Math.max(0, Math.min(cols - 2, Math.floor(y)));
  const v = y - c;
  const c0 = (c + cols) % cols;
  const c1 = (c + 1 + cols) % cols;
  for (let k = 0; k < 3; k++) {
    const above = dir[(r * cols + c0) * 3 + k] * (1 - v) + dir[(r * cols + c1) * 3 + k] * v;
    const under = dir[((r + 1) * cols + c0) * 3 + k] * (1 - v) + dir[((r + 1) * cols + c1) * 3 + k] * v;
    out[k] = above * (1 - w) + under * w;
  }
  const length = Math.sqrt(out[0] * out[0] + out[1] * out[1] + out[2] * out[2]) || 1;
  for (let k = 0; k < 3; k++) out[k] /= length;
};

/** Over how far below the shoulder a fold widens to half the sleeve, in centimetres. */
const WIDENS_CM = 8;

/**
 * The way round a sleeve to read for a stitch, its map folded under the arm.
 *
 * Laid once round, the ends of a sleeve's share of the map meet down the
 * underarm, far apart on the globe. Folded, the map runs once across it round
 * the outer half of the sleeve and back again round the inner, a mirror image
 * at full size: no edge anywhere, only two creases, at the front and the back
 * of the arm. The fold starts as wide as the stitches picked up under the arm
 * and widens over a few centimetres, so that the sleeve still meets the yoke
 * it is knitted from. `half` is how much of the way round is folded back
 * either side of the underarm.
 *
 * No jumper is offered so any more: this is for making again the ones that were.
 */
const folded = (t: number, half: number): number => {
  const fromUnderarm = t < 0.5 ? t : t - 1;
  if (Math.abs(fromUnderarm) >= half) return t;
  return 1 - half + ((fromUnderarm + half) / (2 * half)) * (2 * half - 1);
};

/** A jumper's fabric, its globe laid by another map, given a round's height in centimetres. */
export const mapped = (knitting: Knitting, fabric: Fabric, maps: Maps, { map, seam }: Laying & { map: MapId }, roundCm: number): Fabric => {
  const { stitches, roundPieces, roundKinds } = knitting;
  const { ids, round, edge, turn } = fabric;
  const n = ids.length;
  // Each round's stitches in the order they are worked, by their places in the fabric.
  const within: number[][] = Array.from({ length: fabric.rounds }, () => []);
  for (let i = 0; i < n; i++) within[round[i]].push(i);

  // How far down its piece each round is: from 0 at the first whole one that is no rib to 1 at the last, the ribs with whichever they are next to. A neck with no rib starts at its cast-on.
  const down = new Float64Array(fabric.rounds);
  const plain = (r: number) => within[r].length > 0 && edge[within[r][0]] < 0;
  const whole = (r: number) => (roundKinds[r] ?? "round") === "round";
  const castOn = (r: number) => within[r].every((i) => stitches[ids[i]].type === "castOn") && within[r + 1]?.length > 0 && plain(r + 1);
  const listOf = (piece: string) => within.flatMap((_, r) => (roundPieces[r] === piece && within[r].length > 0 ? [r] : []));
  const picked: Record<string, number> = {};
  for (const piece of mappedPieces) {
    const list = listOf(piece);
    const counted = list.filter((r) => whole(r) && (plain(r) || castOn(r)));
    const steps = Math.max(1, counted.length - 1);
    // Short rows are as far up from the first whole round as there are of them, the back of the neck; or, after it, evenly between the whole ones either side.
    const before = list.filter((r) => plain(r) && !whole(r) && r < counted[0]);
    let at = 0;
    for (const r of list) {
      while (at < counted.length - 1 && counted[at + 1] <= r) at++;
      const short = before.indexOf(r);
      const between = plain(r) && !whole(r) && counted[at + 1] ? (r - counted[at]) / (counted[at + 1] - counted[at]) : 0;
      down[r] = short >= 0 ? (short - before.length) / steps : r < counted[0] ? 0 : (at + between) / steps;
    }
    const first = counted[0] === undefined ? [] : within[counted[0]];
    picked[piece] = first.filter((i) => stitches[ids[i]].type === "pickUp").length / Math.max(1, first.length);
  }

  const lat = new Float64Array(n);
  const looks = new Float64Array(n * 3);
  const found = new Float64Array(3);
  for (const piece of mappedPieces) {
    const table = maps[map][piece];
    const sleeve = piece !== "yoke" && piece !== "body";
    const list = listOf(piece);
    const plains = list.filter(plain).length;
    for (const r of list) {
      const wide = Math.min(1, (down[r] * plains * roundCm) / WIDENS_CM);
      const half = Math.max(1 / within[r].length, picked[piece] / 2 + (1 / 4 - picked[piece] / 2) * wide);
      within[r].forEach((i, k) => {
        // Round the yoke by where its column comes from at the neck, as the globe it is published with is; round the rest evenly, from where its rounds begin.
        const t = piece === "yoke" ? turn[i] : (k + 0.5) / within[r].length;
        readTable(table, !sleeve, down[r], sleeve && canRepeat(map) && !seam ? folded(t, half) : t, found);
        looks.set(found, i * 3);
        lat[i] = Math.asin(Math.max(-1, Math.min(1, found[2])));
      });
    }
  }
  // Antarctica at the foot of every piece, whatever the map: each stitch goes south as its latitude does, and keeps its longitude.
  const foot = polarFoot(lat, { round, pieceOf: (r) => roundPieces[r], edge }, roundCm);
  const dir = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const level = Math.sqrt(looks[i * 3] ** 2 + looks[i * 3 + 1] ** 2) || 1;
    const k = foot[i] === lat[i] ? 1 : Math.cos(foot[i]) / level;
    dir[i * 3] = fine(looks[i * 3] * k);
    dir[i * 3 + 1] = fine(looks[i * 3 + 1] * k);
    dir[i * 3 + 2] = fine(foot[i] === lat[i] ? looks[i * 3 + 2] : Math.sin(foot[i]));
  }
  return { ...fabric, dir };
};
