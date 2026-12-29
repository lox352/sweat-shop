import { milkyWayCells, stars } from "../../../globe/sky/catalogue";
import type { Sky } from "../../../globe/sky/which";
import { beadOf } from "../../../pattern/beads";
import { type Palette, rgbOf, yarnFor } from "../../../reading/palette";

/** How big across a bead is on the globe, as parts of its radius: larger than on the jumper, or it would not be seen. */
const across = (mm: number) => 0.012 * mm ** 1.15;
/** The faintest stars drawn on it: any more, and it is all speckle. */
const drawnTo = 4.6;

/** What a sky's globe is drawn with, in the wool and the beads the jumper is in: see Globe. */
export const drawnSky = (palette: Palette, { outside, faintest, edge, faded, stars: as }: Sky) => {
  const [night, milky, star] = ["A", "B", "C"].map((slot) => yarnFor(palette, slot).hex);
  const [from, to] = [rgbOf(night), rgbOf(milky)];
  // Faded, a cell is as much of the Milky Way's colour as its stitches are knitted in it.
  const much = [0, 1, 2, 3, 4, 5].map((level) => (faded ? [0, 0.3, 0.46, 0.62, 0.78, 0.9][level] : level >= edge ? 1 : 0));
  return {
    cells: milkyWayCells(outside),
    wool: much.map((share) => from.map((c, k) => c + (to[k] - c) * share) as [number, number, number]),
    points: stars
      .filter(({ magnitude }) => magnitude < Math.min(faintest, drawnTo))
      .map(({ dir: [x, y, z], bead }) => ({ dir: [x, outside ? y : -y, z] as const, size: across(beadOf(bead).mm), hex: as === "yarn" ? star : beadOf(bead).hex })),
  };
};
