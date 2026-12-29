import type { BeadId } from "../../pattern/beads";
import type { SlotId } from "../../pattern/design";
import { lookUp, settled } from "../cells";
import type { Fabric } from "../fabric";
import { isTwice } from "../maps";
import { rotationOf } from "../turn";
import { milkyWayCells, stars } from "./catalogue";
import type { Sky } from "./which";

/**
 * The sky laid on a jumper: which yarn each stitch is in, and which have a
 * bead.
 *
 * Laid as the Earth is (see globe/lay), each stitch over a place on it. The
 * Milky Way is looked up under each stitch, as land is. A star is a point,
 * with no stitch of its own, so it is done the other way about: each is put
 * on the stitch that looks nearest to it, the brighter having it where two
 * would share one.
 */

/** The sky's yarns as slots: the night, the Milky Way, and the stars where they are knitted. */
export const skySlots: SlotId[] = ["A", "B", "C"];
const Night = 0;
const MilkyWay = 1;
const StarYarn = 2;

/** What a sky puts on a fabric: each stitch's yarn, by its place there, and the beads, each on a stitch. */
export interface Laid {
  yarns: Uint8Array;
  at: number[];
  beads: BeadId[];
}

/* ------------------------------------------------------- the Milky Way */

/** How much of each step of its brightness is knitted in its yarn where it is faded, and the four by four of stitches that is dealt out over. */
const share = [0, 0.3, 0.46, 0.62, 0.78, 0.9];
const dealt = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((place) => (place + 0.5) / 16);

/* ----------------------------------------------------------- the stars */

/** How far from a star the stitch it is put on can look, in degrees: further, and it is in a hole - the neck, a cuff, the hem. */
const REACH = 3;
/** How big the boxes are that the stitches are kept in, by which way they look: twice round for each once down. */
const BOX = 3;
const BANDS = 180 / BOX;

/** Some stitches by which way they look, for the nearest to a direction to be found among a few of them. */
export interface Boxes {
  /** Where each band of latitude's boxes start, and where each box's stitches do in `places`. */
  band: Int32Array;
  box: Int32Array;
  places: Int32Array;
}
const bandOf = (z: number) => Math.min(BANDS - 1, Math.floor((Math.acos(z > 1 ? 1 : z < -1 ? -1 : z) / Math.PI) * BANDS));
const roundOf = (x: number, y: number) => (Math.atan2(y, x) + Math.PI) / (2 * Math.PI);
/** As many boxes round a band as keep them about as wide as they are deep. */
const boxesIn = (band: number) => Math.max(1, Math.round((360 / BOX) * Math.sin(((band + 0.5) / BANDS) * Math.PI)));

export const boxUp = (dir: Float32Array, places: number[]): Boxes => {
  const band = new Int32Array(BANDS + 1);
  for (let b = 0; b < BANDS; b++) band[b + 1] = band[b] + boxesIn(b);
  const boxOf = places.map((i) => {
    const b = bandOf(dir[i * 3 + 2]);
    const n = band[b + 1] - band[b];
    return band[b] + Math.min(n - 1, Math.floor(roundOf(dir[i * 3], dir[i * 3 + 1]) * n));
  });
  const box = new Int32Array(band[BANDS] + 1);
  for (const one of boxOf) box[one + 1]++;
  for (let k = 0; k < band[BANDS]; k++) box[k + 1] += box[k];
  const next = box.slice();
  const sorted = new Int32Array(places.length);
  places.forEach((i, k) => (sorted[next[boxOf[k]]++] = i));
  return { band, box, places: sorted };
};

const NEAR = Math.cos((REACH * Math.PI) / 180);
/** The stitch that looks nearest to a direction, or -1 where none does within REACH, or closer than that: `near` is the cosine of how close. */
export const nearest = (dir: Float32Array, { band, box, places }: Boxes, x: number, y: number, z: number, near = NEAR): number => {
  let found = -1;
  let best = near;
  const b = bandOf(z);
  const round = roundOf(x, y);
  for (let c = Math.max(0, b - 1); c <= Math.min(BANDS - 1, b + 1); c++) {
    const n = band[c + 1] - band[c];
    // How far round a band REACH can be, which near a pole is all of it: by the edge of the band nearest the pole.
    const narrow = Math.sin((Math.min(c, BANDS - 1 - c) / BANDS) * Math.PI);
    const wide = Math.sin((REACH * Math.PI) / 180) / Math.max(narrow, 1e-9);
    const reach = wide >= 1 ? n : Math.ceil((Math.asin(wide) / (2 * Math.PI)) * n);
    const middle = Math.floor(round * n);
    const all = reach * 2 + 1 >= n;
    for (let k = all ? 0 : middle - reach, last = all ? n - 1 : middle + reach; k <= last; k++) {
      const one = band[c] + ((k % n) + n) % n;
      for (let p = box[one]; p < box[one + 1]; p++) {
        const i = places[p];
        const towards = dir[i * 3] * x + dir[i * 3 + 1] * y + dir[i * 3 + 2] * z;
        if (towards > best) {
          best = towards;
          found = i;
        }
      }
    }
  }
  return found;
};

/** The sheets a jumper is of, each one looking any one way only once: the yoke and the body, and each sleeve. Of each, the stitches `among` has. */
export const sheetsOf = ({ round, pieces, dir }: Fabric, among: ArrayLike<number | boolean>): { each: Boxes[]; all: Boxes } => {
  const sheets = new Map<string, number[]>();
  const all: number[] = [];
  for (let i = 0; i < among.length; i++) {
    if (!among[i]) continue;
    const piece = pieces[round[i]];
    const sheet = piece === "yoke" ? "body" : piece;
    if (!sheets.has(sheet)) sheets.set(sheet, []);
    sheets.get(sheet)!.push(i);
    all.push(i);
  }
  return { each: [...sheets.values()].map((places) => boxUp(dir, places)), all: boxUp(dir, all) };
};
// Kept for as long as the fabric is, as a sky is turned many times on one.
const sheetsKept = new WeakMap<Fabric, ReturnType<typeof sheetsOf>>();

/** What stars are laid on: a place that is on a jumper twice, or seen from the chest through a body and a sleeve, has its star on each. */
export const sheetsFor = (fabric: Fabric, sky: Sky): Boxes[] => {
  let sheets = sheetsKept.get(fabric);
  if (!sheets) sheetsKept.set(fabric, (sheets = sheetsOf(fabric, fabric.plain)));
  return isTwice(sky) || sky.map === "chest" ? sheets.each : [sheets.all];
};

/** A sky on a fabric. `out` is somewhere to put the yarns, a number for each stitch of it. */
export const layOut = (fabric: Fabric, sky: Sky, out = new Uint8Array(fabric.ids.length)): Laid => {
  const { dir, round, edge, short } = fabric;
  const turned = settled(rotationOf(sky));
  const yarns = lookUp(dir, turned, milkyWayCells(sky.outside), out);
  // An edge is all night; and so is a short row, whose wrong side would have its floats at the front.
  let start = 0;
  for (let i = 0; i < yarns.length; i++) {
    if (round[i] !== round[start]) start = i;
    yarns[i] = edge[i] >= 0 || short[round[i]] ? Night : (sky.faded ? share[yarns[i]] > dealt[(round[i] % 4) * 4 + ((i - start) % 4)] : yarns[i] >= sky.edge) ? MilkyWay : Night;
  }

  const on = sheetsFor(fabric, sky);
  const at: number[] = [];
  const beads: BeadId[] = [];
  const taken = new Uint8Array(yarns.length);
  const [a, b, c, d, e, f, g, h, k] = turned;
  for (const { dir: [x, there, z], magnitude, bead } of stars) {
    if (magnitude >= sky.faintest) break;
    const y = sky.outside ? there : -there;
    for (const boxes of on) {
      // Back from the sky to the jumper: the turn the other way.
      const i = nearest(dir, boxes, a * x + d * y + g * z, b * x + e * y + h * z, c * x + f * y + k * z);
      if (i < 0 || taken[i]) continue;
      taken[i] = 1;
      if (sky.stars === "yarn") yarns[i] = StarYarn;
      else {
        at.push(i);
        beads.push(bead);
      }
    }
  }
  return { yarns, at, beads };
};
