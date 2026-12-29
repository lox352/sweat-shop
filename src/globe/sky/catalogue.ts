import type { BeadId, BeadSize, BeadTone } from "../../pattern/beads";
import { HEIGHT, WIDTH } from "../cells";
import { fine } from "../fabric";
import milkyWayText from "./milky-way.txt?raw";
import starText from "./stars.txt?raw";

/**
 * The sky: its stars to magnitude 5.5, and the Milky Way, in six steps from
 * none of it to the brightest of its heart. Both are
 * jumpers.whichlooklike.space's own, made from d3-celestial's catalogues: Olaf
 * Frohn's, whose licence goes out with the site, in public/licences.
 *
 * A place on it is a right ascension and a declination, in degrees (J2000).
 * As a globe those are a longitude and a latitude, but a globe of the sky is
 * looked at from inside: with north up, right ascension grows to the left.
 * So the sky as it is seen from the Earth has its longitudes the other way
 * about - Orion's, at 84 degrees, is 84 west - and then is a globe like
 * another, to be turned and laid on a jumper just as the Earth is. As a globe
 * of the stars has it, which is seen from outside, they are as they are.
 */
export interface Star {
  /** Which way it is, as on a globe of the stars: x towards 0h on the equator, y towards 6h, z the north celestial pole. */
  dir: [number, number, number];
  /** How bright: a lower number is brighter, and Sirius is below nought. */
  magnitude: number;
  /** What it is as a bead: its size by how bright it is, its colour by the star's own. */
  bead: BeadId;
}

/** Brighter than each of these is a bigger bead, and bluer than each of these (as astronomers have a colour, B-V) another colour. */
const sizeOf = (magnitude: number): BeadSize => (magnitude < 1.5 ? "4mm" : magnitude < 3 ? "6-0" : "8-0");
const toneOf = (bv: number): BeadTone => (bv < 0 ? "blue-white" : bv < 0.6 ? "white" : bv < 1.2 ? "gold" : "copper");

const D = Math.PI / 180;
/** Every star, the brightest first. */
export const stars: Star[] = starText
  .trim()
  .split("\n")
  .map((line) => {
    const [ra, dec, magnitude, bv] = line.split(" ").map(Number);
    return {
      dir: [fine(Math.cos(dec * D) * Math.cos(ra * D)), fine(Math.cos(dec * D) * Math.sin(ra * D)), fine(Math.sin(dec * D))],
      magnitude,
      bead: `${sizeOf(magnitude)}-${toneOf(bv)}`,
    };
  });

/** The steps of the Milky Way's brightness: none, and five more of it. */
export const LEVELS = 6;

const decode = (source: string): Uint8Array => {
  const cells = new Uint8Array(WIDTH * HEIGHT);
  const rows = source.trim().split("\n");
  if (rows.length !== HEIGHT) throw new Error(`the Milky Way has ${rows.length} rows, not ${HEIGHT}`);
  rows.forEach((row, y) => {
    let x = 0;
    for (const [, letter, count] of row.matchAll(/([.a-e])(\d*)/g)) {
      const n = count ? Number(count) : 1;
      cells.fill(".abcde".indexOf(letter), y * WIDTH + x, y * WIDTH + x + n);
      x += n;
    }
    if (x !== WIDTH) throw new Error(`row ${y} of the Milky Way is ${x} cells, not ${WIDTH}`);
  });
  return cells;
};

let kept: { outside: Uint8Array; inside: Uint8Array } | undefined;
/** How bright the Milky Way is in each cell, 0 to 5: as on a globe of the stars, seen from `outside`, or as it is seen from the Earth. */
export const milkyWayCells = (outside: boolean): Uint8Array => {
  if (!kept) {
    const cells = decode(milkyWayText);
    const mirrored = new Uint8Array(cells.length);
    for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) mirrored[y * WIDTH + x] = cells[y * WIDTH + (WIDTH - 1 - x)];
    kept = { outside: cells, inside: mirrored };
  }
  return outside ? kept.outside : kept.inside;
};
