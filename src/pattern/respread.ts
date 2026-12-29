/**
 * Where the stitches of a yoke's rounds lie round the neck, from the cast-on
 * down: every round divides the way round between its stitches, a stitch
 * worked into another having what that one had, and a stitch made between two
 * pushing its neighbours aside over about five centimetres.
 *
 * What places a fitted yoke's increases (compiler/designs/wool-week/strips/
 * body), and what says which way round the jumper each stitch looks, for a
 * globe laid on it (globe/fabric).
 */

/** How far a made stitch pushes its neighbours aside, in stitches either way. */
const SPREAD = 16;
const spreadWeights = Array.from({ length: 2 * SPREAD + 1 }, (_, i) => SPREAD + 1 - Math.abs(i - SPREAD));
const spreadTotal = spreadWeights.reduce((a, b) => a + b, 0);

/** A round's division of the way round the neck: stitch i has from B[i] to B[i + 1], and B[n] is B[0] + 1. */
export type Division = Float64Array;

export const uniform = (n: number): Division => Float64Array.from({ length: n + 1 }, (_, i) => i / n);

/** A round's division, from the round before's and which of its stitches are made in it. */
export const respread = (B: Division, made: ArrayLike<boolean | number>): Division => {
  const n1 = made.length;
  const n0 = B.length - 1;
  const Xb = new Float64Array(n1 + 1);
  let any = false;
  for (let y = 0; y < n1; y++) {
    Xb[y + 1] = Xb[y] + (made[y] ? 0 : 1);
    if (made[y]) any = true;
  }
  if (Xb[n1] !== n0) throw new Error(`a round of ${n1} with ${n1 - Xb[n1]} made does not follow one of ${n0}`);
  if (!any) return B;
  const U = (x: number) => {
    const q = Math.floor(x / n0);
    const r = x - q * n0;
    const i = Math.min(n0 - 1, Math.floor(r));
    return B[i] + (r - i) * (B[i + 1] - B[i]) + q;
  };
  const xb = (y: number) => {
    const q = Math.floor(y / n1);
    return Xb[y - q * n1] + q * n0;
  };
  const out = new Float64Array(n1 + 1);
  for (let y = 0; y <= n1; y++) {
    let x = 0;
    for (let k = -SPREAD; k <= SPREAD; k++) x += spreadWeights[k + SPREAD] * xb(y + k);
    out[y] = U(x / spreadTotal);
  }
  return out;
};
