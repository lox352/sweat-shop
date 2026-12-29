/**
 * The South Pole at the foot of every piece, whatever the map: Antarctica
 * round the hem and each cuff.
 *
 * Each piece below the yoke is left as its map has it down to its round
 * FOOT_CM above its last plain one; from there it is stretched south so the
 * last plain round reaches SOUTH degrees, and the rib past it is squeezed
 * into what is left on the way to the pole. It reads only the latitudes the
 * map gives and moves each stitch by its own alone, so a round that does not
 * lie along a line of latitude bends with the globe under it rather than
 * tearing.
 *
 * The stretch grows steadily, from none where it starts to the most at the
 * hem: a latitude t of the way from there to the last round's is pushed south
 * by t squared of what it takes to get there, so the latitude runs on down
 * the piece with no kink where the stretch begins. A piece whose last round
 * already reaches as far is left alone.
 */

/** How far up from its last plain round each piece's stretch starts, in centimetres of knitting. */
const FOOT_CM = 15;
/** How far south each piece's last plain round reaches, in degrees: Antarctica, short of the pole. */
const SOUTH = 80;

/** Latitudes, in radians, with every piece's foot stretched south: `pieceOf` a round, and the edge each stitch is part of, or -1. */
export const polarFoot = (lat: Float64Array, { round, pieceOf, edge }: { round: Int32Array; pieceOf: (round: number) => string; edge: Int32Array }, roundCm: number): Float64Array => {
  const out = lat.slice();
  const goal = (-SOUTH * Math.PI) / 180;
  const left = goal + Math.PI / 2;
  // Each piece's plain rounds' mean latitudes.
  const sums = new Map<string, Map<number, [number, number]>>();
  for (let i = 0; i < lat.length; i++) {
    const piece = pieceOf(round[i]);
    if (piece === "yoke" || edge[i] >= 0) continue;
    if (!sums.has(piece)) sums.set(piece, new Map());
    const rounds = sums.get(piece)!;
    const sum = rounds.get(round[i]);
    if (sum) {
      sum[0] += lat[i];
      sum[1]++;
    } else rounds.set(round[i], [lat[i], 1]);
  }
  // Each piece's stretch: where it starts, where its last round is, and how much further south that goes.
  const stretch = new Map<string, { start: number; end: number; by: number }>();
  for (const [piece, rounds] of sums) {
    // From the top down.
    const means = [...rounds.values()].map(([sum, count]) => sum / count).sort((a, b) => b - a);
    if (means.length < 2) continue;
    const end = means[means.length - 1];
    const start = means[Math.max(0, means.length - 1 - Math.round(FOOT_CM / roundCm))];
    if (start > end && end > goal) stretch.set(piece, { start, end, by: end - goal });
  }
  for (let i = 0; i < lat.length; i++) {
    const s = stretch.get(pieceOf(round[i]));
    if (!s || lat[i] >= s.start) continue;
    // How far from where the stretch starts to the last round. Past it - the rib, and the south of a last round that is not level - on towards the
    // pole, as steeply as the stretch ends but slowing so as never to reach it.
    const t = (s.start - lat[i]) / (s.start - s.end);
    const steep = 1 + (2 * s.by) / (s.start - s.end);
    out[i] = t <= 1 ? lat[i] - s.by * t * t : goal - left * (1 - Math.exp((-steep * (s.end - lat[i])) / left));
  }
  return out;
};
