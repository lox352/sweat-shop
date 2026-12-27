import { chevronDepth } from "./stitch-quad";

/**
 * The stitch a line of sight meets first, of those drawn facing it, by where
 * it comes among them, and how far off it is; or nothing.
 *
 * Worked out from what each stitch is drawn by - a matrix each, as
 * StitchInstances sets them: across it, up it, out of the sweater, and where
 * it is - so it is the stitch that is seen there, to the edge of its V (see
 * stitch-quad). A hundred thousand are looked through in a millisecond or
 * two, which is as often as a finger moves. One seen from behind, through the
 * neck or up a cuff, is not met: it is the sweater's inside.
 */
export const stitchMet = (
  matrices: ArrayLike<number>,
  count: number,
  [ox, oy, oz]: readonly [number, number, number],
  /** One long, for the distance to be in the sweater's own measure. */
  [dx, dy, dz]: readonly [number, number, number],
): { index: number; distance: number } | undefined => {
  let index = -1;
  let distance = Infinity;
  for (let at = 0, m = 0; at < count; at++, m += 16) {
    const facing = dx * matrices[m + 8] + dy * matrices[m + 9] + dz * matrices[m + 10];
    if (facing > -1e-6) continue;
    const [px, py, pz] = [ox - matrices[m + 12], oy - matrices[m + 13], oz - matrices[m + 14]];
    const t = -(px * matrices[m + 8] + py * matrices[m + 9] + pz * matrices[m + 10]) / facing;
    if (t <= 0 || t >= distance) continue;
    // Where in the stitch: from its middle, in its own widths and heights.
    const [hx, hy, hz] = [px + dx * t, py + dy * t, pz + dz * t];
    const [ax, ay, az] = [matrices[m], matrices[m + 1], matrices[m + 2]];
    const across = (hx * ax + hy * ay + hz * az) / (ax * ax + ay * ay + az * az);
    if (across < -0.5 || across > 0.5) continue;
    const [bx, by, bz] = [matrices[m + 4], matrices[m + 5], matrices[m + 6]];
    const up = (hx * bx + hy * by + hz * bz) / (bx * bx + by * by + bz * bz) + 0.5;
    // Up from the V's lower edge, which dips to a point in the middle.
    const inV = up - chevronDepth * (2 * Math.abs(across) - 1);
    if (inV < 0 || inV > 1) continue;
    index = at;
    distance = t;
  }
  return index < 0 ? undefined : { index, distance };
};
