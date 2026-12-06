import type * as THREE from "three";

/**
 * Squares a stitch's frame on the sweater, in place, from what its
 * neighbours make of it (see neighbours.ts): `across` towards the stitch
 * before it, and `up` the way the knitting grew, from the stitch it was
 * worked into. Crossed, the two face out of the sweater, into `normal`; `up`
 * is then made square to `across`. The stitch's V points back down `up`, to
 * the stitch it was worked into (see stitch-quad).
 *
 * That is towards the cast-on: from the top down, up to the neck. A sweater
 * knitted from the bottom up is drawn as its twin from the top down (see
 * SweaterModel), so there each stitch is `turned`, half round in the fabric:
 * `across` and `up` both reversed, its V points down its column to the cuff
 * or the hem, as the knitter's do, and it faces out just the same.
 */
export const squareStitch = (across: THREE.Vector3, up: THREE.Vector3, normal: THREE.Vector3, turned = false): void => {
  across.normalize();
  up.normalize();
  if (turned) {
    across.negate();
    up.negate();
  }
  normal.crossVectors(across, up);
  if (normal.lengthSq() < 1e-8) normal.set(0, 0, 1);
  normal.normalize();
  // Square the basis: up need not be quite perpendicular to across.
  up.crossVectors(normal, across).normalize();
};
