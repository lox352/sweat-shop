/**
 * How a globe is turned inside a jumper.
 *
 * Every stitch has a direction of its own in the jumper's frame (see fabric):
 * x towards the middle of the front, y towards the wearer's left, z up
 * through the neck. The globe's turn is one rotation, taking that frame to the
 * globe's own - x through 0N 0E, z through its North Pole - so the place under
 * a stitch is the turn times its direction. Turning the globe changes the
 * turn, and nothing about the knitting.
 *
 * It is kept as a knitter would say it: the place at the middle of the front,
 * and how far north leans from straight up the jumper.
 */
export interface Turn {
  /** What is at the middle of the front, in degrees: north and east of 0N 0E, or south and west of it below nought. */
  lat: number;
  lon: number;
  /** How far north is turned from straight up the jumper, in degrees, clockwise as the front is looked at. */
  tilt: number;
}

/** A 3x3 rotation, row by row. */
export type Mat3 = [number, number, number, number, number, number, number, number, number];
export type Vec3 = [number, number, number];

const D = Math.PI / 180;

export const multiply = (a: Mat3, b: Mat3): Mat3 => {
  const out = new Array(9).fill(0) as Mat3;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) out[r * 3 + c] += a[r * 3 + k] * b[k * 3 + c];
  return out;
};

/** A rotation by `angle` radians about a unit axis. */
export const axisAngle = ([x, y, z]: Vec3, angle: number): Mat3 => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
};

/** A turn as a rotation: about the front by the tilt, then up by the latitude, about the jumper's side, then round by the longitude, about the pole. */
export const rotationOf = ({ lat, lon, tilt }: Turn): Mat3 =>
  multiply(axisAngle([0, 0, 1], lon * D), multiply(axisAngle([0, 1, 0], -lat * D), axisAngle([1, 0, 0], tilt * D)));

/** The place on the globe a direction in the jumper's frame meets. */
export const placeUnder = (m: Mat3, [x, y, z]: Vec3): { lat: number; lon: number } => ({
  lat: Math.asin(Math.max(-1, Math.min(1, m[6] * x + m[7] * y + m[8] * z))) / D,
  lon: Math.atan2(m[3] * x + m[4] * y + m[5] * z, m[0] * x + m[1] * y + m[2] * z) / D,
});
