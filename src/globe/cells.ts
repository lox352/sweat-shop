import type { Mat3 } from "./turn";

/**
 * A globe as cells to be looked up: a third of a degree each, a row at a time
 * from its north pole down and each row from 180 west round to 180 east.
 */
export const WIDTH = 1080;
export const HEIGHT = 540;

/** A turn as it is reckoned with: to a billionth, the same on every device. */
export const settled = (turned: Mat3): Mat3 => turned.map((x) => Math.round(x * 2 ** 30) / 2 ** 30) as Mat3;

/**
 * A hair past the edge of a cell, as parts of one: a millimetre or two of the
 * Earth. A jumper is full of stitches that look exactly along the edge between
 * two cells - every one level with the underarms is on the equator - and which
 * side of it one falls should not turn on the last place of a device's sines.
 */
const HAIR = 1e-7;

/** What is under each of some directions, turned: the point it meets, looked up. */
export const lookUp = (dir: Float32Array, turned: Mat3, cells: Uint8Array, out: Uint8Array): Uint8Array => {
  const m = settled(turned);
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
