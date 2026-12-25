import { type Surface, type Worn, numbers } from "./worn";

/** How much further round one side may be than the other, as a share, and the two still be the same knitting. */
const alike = 0.02;

/** What is on the other side of the wearer from a piece: a left sleeve's right one, and what goes round them both, itself. */
const oppositeOf = (piece: string) =>
  piece.endsWith("-left") ? piece.replace(/-left$/, "-right") : piece.endsWith("-right") ? piece.replace(/-right$/, "-left") : piece;

const matches = (one: Surface, other: Surface | undefined): other is Surface =>
  !!other && one.rows === other.rows && one.cols === other.cols && one.around.every((value, row) => Math.abs(value - other.around[row]) <= alike * value);

/**
 * A worn sweater hanging as evenly as its wearer stands.
 *
 * Wool grips. While a sweater settles, one cuff may catch at the wrist and
 * the other slip on over the hand, and the sweater is then held a little to
 * one side for good. Which side is chance: on a body the same both sides, its
 * mirror image is as likely. So it is drawn half way between the two. A sweater whose
 * sides are not the same knitting has no such mirror image, and is left as
 * it came to rest.
 *
 * Every piece's rounds begin at the middle of its back or, on a sleeve, under
 * the arm, and go the same way round the wearer: so the mirror image of a
 * column is the one as far round the other way.
 */
export const balanced = (worn: Worn): Worn => {
  if (!Object.entries(worn).every(([piece, surface]) => matches(surface, worn[oppositeOf(piece)]))) return worn;
  return Object.fromEntries(
    Object.entries(worn).map(([piece, surface]) => {
      const { rows, cols, points } = surface;
      const across = worn[oppositeOf(piece)].points;
      const out = new Float32Array(points.length);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const at = (row * cols + col) * numbers;
          const mirrored = (row * cols + ((cols - col) % cols)) * numbers;
          out[at] = (points[at] - across[mirrored]) / 2;
          for (let k = 1; k < numbers; k++) out[at + k] = (points[at + k] + across[mirrored + k]) / 2;
        }
      }
      return [piece, { ...surface, points: out }];
    }),
  );
};
