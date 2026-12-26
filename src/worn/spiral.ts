import type { Knitting } from "../pattern/knitting";
import { worksInto } from "../pattern/Stitch";
import type { Places } from "./places";

/** How many rounds a piece's edge takes to close: see spiralled. */
const closing = 6;

/**
 * Stitches laid in level rounds, moved to where the spiral they are knitted
 * in has them, in place. `positions` is three numbers a stitch, by id.
 *
 * A round is a turn of a spiral, not a ring: each stitch is a little lower
 * than the one before, so that a round's last stitch is level with the next
 * round's first. A worn shape has none of that in it, since it is evened out
 * from side to side (see balance) and the two sides lean opposite ways. Laid
 * on it, a round would end level with its own beginning, a round above the
 * next one's; and a pattern that has a picture meet across the join, by
 * starting its other half a round late, would be drawn with a step in it.
 *
 * So a stitch before the middle of its round goes back up its column towards
 * the one it was worked into, and one after the middle on down towards the
 * one worked into it: half way, right at the join, where the two meet. It is
 * its own column's step it goes by, so the spiral closes up where the rounds
 * do, and runs on from the yoke down the body, and down each sleeve from
 * under the arm. But a step within its piece: at the corners of an armhole
 * the stitch the other side is several rounds away, and a share of that would
 * take it into the wearer. There it goes by the step the other way.
 *
 * But the edges, at the neck, the cuffs and the hem, are level, as a knitter
 * closes them with the end of the yarn. That is where the yarn ends: a piece
 * whose rounds were moved to begin somewhere else ends on part of a round,
 * and its edge is level either side of there, not of its join.
 *
 * It stands on the shape being even. One whose sleeves are not the same
 * knitting is kept as it settled, and has some of its spiral in it still:
 * no design has such sleeves, and shapes.test.ts would find its joins off.
 */
export const spiralled = ({ stitches, rounds, roundPieces }: Knitting, { down, round, rounds: whole, pieceOf }: Places, positions: Float32Array): void => {
  const [yoke] = roundPieces;
  const level = positions.slice();
  const isPlaced = (id: number) => pieceOf[id] !== undefined;

  /** The first stitch of its piece worked into each, or -1. */
  const child = new Int32Array(stitches.length).fill(-1);
  /** Those before and after it in its round, or itself: on its own side of the join, which a short row runs straight across, and where the level rounds are a row apart. */
  const before = Int32Array.from(child, (_, id) => id);
  const after = before.slice();
  for (const stitch of stitches) {
    if (isPlaced(stitch.id)) for (const below of worksInto(stitch)) if (child[below] === -1 && pieceOf[below] === pieceOf[stitch.id]) child[below] = stitch.id;
  }
  for (const ids of rounds) {
    let previous = -1;
    for (const id of ids) {
      if (!isPlaced(id)) continue;
      if (previous !== -1 && Math.abs(round[previous] - round[id]) < 0.5) {
        before[id] = previous;
        after[previous] = id;
      }
      previous = id;
    }
  }

  /** How far round from its join each piece's edge is closed: nowhere, but where its last is part of a round. The yoke's is its top, where it begins. */
  const ends = Object.fromEntries(Object.keys(whole).map((piece) => [piece, 0]));
  pieceOf.forEach((piece, id) => {
    if (piece !== undefined && piece !== yoke && down[id] > whole[piece].length - 1) ends[piece] += 1 / whole[piece][whole[piece].length - 1].length;
  });

  for (const stitch of stitches) {
    const { id } = stitch;
    const piece = pieceOf[id];
    if (piece === undefined) continue;
    const fromEdge = piece === yoke ? down[id] : whole[piece].length - 1 - down[id];
    const closed = 1 - Math.min(Math.max(fromEdge / closing, 0), 1);
    const atEdge = ends[piece] - (round[id] < ends[piece] ? 1 : 0);
    const by = (round[id] - 0.5) * (1 - closed) + atEdge * closed;
    if (by === 0) continue;
    const worked = worksInto(stitch).filter((above) => pieceOf[above] === piece);
    const above = worked[worked.length >> 1];
    const below = child[id];
    // Nor has a new stitch one it was worked into, or a bound off one any worked into it.
    const [to, from] = below !== -1 && (by > 0 || above === undefined) ? [below, id] : [id, above];
    if (from === undefined) continue;
    const [x, y, z] = [level[to * 3] - level[from * 3], level[to * 3 + 1] - level[from * 3 + 1], level[to * 3 + 2] - level[from * 3 + 2]];
    // Down its column, not along its round: a decrease leans, and its stitches would be drawn together.
    const [a, b] = [after[id] * 3, before[id] * 3];
    const [u, v, w] = [level[a] - level[b], level[a + 1] - level[b + 1], level[a + 2] - level[b + 2]];
    const lean = (x * u + y * v + z * w) / (u * u + v * v + w * w || 1);
    positions[id * 3] += by * (x - lean * u);
    positions[id * 3 + 1] += by * (y - lean * v);
    positions[id * 3 + 2] += by * (z - lean * w);
  }
};
