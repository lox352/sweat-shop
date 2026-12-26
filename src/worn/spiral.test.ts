import { describe, expect, it } from "vitest";
import { sweaterById } from "../compiler/designs";
import { buildSweater } from "../compiler/engine/engine";
import { isFabric, worksInto } from "../pattern/Stitch";
import { placesOf } from "./places";
import { spiralled } from "./spiral";

/** A sweater with short rows across the back of its neck, each piece laid as a tube of level rounds, one above the next and a centimetre apart. */
const { knitting } = buildSweater(sweaterById("hamefarin")!, "xs");
const places = placesOf(knitting);
const pieces = Object.keys(places.rounds);
const radius = 20;
const level = Float32Array.from({ length: knitting.stitches.length * 3 }, (_, index) => {
  const id = Math.floor(index / 3);
  const piece = places.pieceOf[id];
  if (piece === undefined) return 0;
  const turn = 2 * Math.PI * places.round[id];
  // The body goes on from the yoke's foot.
  const top = piece === "yoke" ? 0 : places.rounds.yoke.length;
  return [radius * Math.sin(turn), -top - places.down[id], -radius * Math.cos(turn)][index % 3];
});
const laid = level.slice();
spiralled(knitting, places, laid);
const height = (id: number) => laid[id * 3 + 1];

describe("level rounds moved to the spiral they are knitted in", () => {
  it.each(pieces)("ends each round of the %s level with the beginning of the next", (piece) => {
    const rounds = places.rounds[piece];
    // Away from the edges, which are closed: the yoke's top, and the others' foot.
    const [from, to] = piece === "yoke" ? [6, rounds.length - 1] : [0, rounds.length - 8];
    for (let row = from; row < to; row++) {
      const [end, start] = [rounds[row][rounds[row].length - 1], rounds[row + 1][0]];
      // Short rows come between, and there is more than one row to go down.
      if (places.down[start] - places.down[end] !== 1 || knitting.stitches[start].links.some((below) => places.down[below] % 1 !== 0)) continue;
      expect(Math.abs(height(end) - height(start)), `round ${row}`).toBeLessThan(0.03);
    }
  });

  it("runs on down every round, each stitch no higher than the one before, and a round lower by its end", () => {
    for (const ids of places.rounds.body.slice(5, -8)) {
      for (let index = 1; index < ids.length; index++) expect(height(ids[index])).toBeLessThan(height(ids[index - 1]) + 1e-4);
      expect(height(ids[0]) - height(ids[ids.length - 1])).toBeCloseTo(1, 1);
    }
  });

  it("runs on from the yoke into the body", () => {
    const [end, start] = [places.rounds.yoke[places.rounds.yoke.length - 1].at(-1)!, places.rounds.body[0][0]];
    expect(Math.abs(height(end) - height(start))).toBeLessThan(0.03);
  });

  it("runs straight on where a short row crosses the join", () => {
    let crossings = 0;
    knitting.rounds.forEach((round, index) => {
      if ((knitting.roundKinds[index] ?? "round") === "round") return;
      const ids = round.filter((id) => isFabric(knitting.stitches[id]));
      for (let k = 1; k < ids.length; k++) {
        const [one, other] = [ids[k - 1], ids[k]];
        if (Math.abs(places.round[one] - places.round[other]) < 0.5) continue;
        crossings++;
        expect(Math.abs(height(one) - height(other))).toBeLessThan(0.03);
      }
    });
    expect(crossings).toBeGreaterThan(2);
  });

  it("leaves the edges level: the neck, the cuffs and the hem", () => {
    for (const piece of pieces) {
      const rounds = places.rounds[piece];
      for (const id of piece === "yoke" ? rounds[0] : rounds[rounds.length - 1]) expect(height(id)).toBeCloseTo(level[id * 3 + 1], 5);
    }
  });

  it("moves each stitch half a round at most, and hardly along it", () => {
    // But where one piece is worked out of another, which these tubes are not laid side by side for.
    const joining = new Set<number>();
    for (const stitch of knitting.stitches) {
      for (const below of worksInto(stitch)) if (places.pieceOf[below] !== places.pieceOf[stitch.id]) joining.add(below).add(stitch.id);
    }
    for (const { id } of knitting.stitches) {
      const piece = places.pieceOf[id];
      if (piece === undefined || joining.has(id)) continue;
      const wide = (2 * Math.PI * radius) / places.rounds[piece][Math.floor(places.down[id])].length;
      expect(Math.hypot(laid[id * 3] - level[id * 3], laid[id * 3 + 2] - level[id * 3 + 2]) / wide).toBeLessThan(0.05);
      expect(Math.abs(laid[id * 3 + 1] - level[id * 3 + 1])).toBeLessThan(0.55);
    }
  });
});
