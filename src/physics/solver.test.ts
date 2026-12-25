import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { isFabric } from "../pattern/Stitch";
import { settle } from "./solver";
import { testBody } from "./test-body";
import { defaultTuning } from "./tuning";

const { knitting } = buildSweater(testSweater, "one");
const tension = { stitchesPer10cm: 5 };
const fabric = knitting.stitches.filter(isFabric).map((stitch) => stitch.id);
const hash = (positions: Float32Array) =>
  createHash("sha256").update(Buffer.from(positions.buffer)).digest("hex");

describe("settling the test sweater on somebody", () => {
  /** Where every stitch was at each look at it, the last a few hundredths of a second before it was at rest. */
  const looks: Float64Array[] = [];
  const first = settle(knitting, tension, testBody(), {}, (_, positions) => looks.push(Float64Array.from(positions)));
  const at = (id: number) => first.positions.subarray(id * 3, id * 3 + 3);
  const pieceOf = new Map(knitting.rounds.flatMap((round, index) => round.map((id) => [id, knitting.roundPieces[index]] as const)));

  it("comes to rest", () => {
    expect(first.rested).toBe(true);
    expect(first.positions.every(Number.isFinite)).toBe(true);
  });

  it("gives the same answer every time it is run", () => {
    expect(hash(settle(knitting, tension, testBody()).positions)).toBe(hash(first.positions));
  }, 30_000);

  it("leaves no stitch inside whoever wears it", () => {
    // Clear is of the fabric's own thickness: that much less is the skin.
    for (const id of fabric) {
      const [x, y, z] = at(id);
      expect(first.clearOf(pieceOf.get(id)!, x, y, z), `stitch ${id}`).toBeGreaterThan(-defaultTuning.thickness);
    }
  });

  it("hangs from the shoulders, a sleeve round each arm", () => {
    const heights = fabric.map((id) => at(id)[1]);
    expect(Math.max(...heights)).toBeLessThan(12);
    expect(Math.min(...heights)).toBeGreaterThan(-25);
    const across = (piece: string) => {
      const ids = fabric.filter((id) => pieceOf.get(id) === piece);
      return ids.reduce((sum, id) => sum + at(id)[0], 0) / ids.length;
    };
    expect(across("sleeve-left")).toBeGreaterThan(8);
    expect(across("sleeve-right")).toBeLessThan(-8);
  });

  it("is not twisted by its own yarn", () => {
    // How far a round goes round over the last half of the settling, as the mean of its stitches. This body's trunk is as round as a pipe, and the whole sweater may slide on it: but not the neck without the hem.
    const from = looks[Math.floor(looks.length / 2)];
    const turnOf = (round: number[]) => {
      const ids = round.filter((id) => isFabric(knitting.stitches[id]));
      const turn = ids.reduce((sum, id) => {
        const gone = Math.atan2(first.positions[id * 3], first.positions[id * 3 + 2]) - Math.atan2(from[id * 3], from[id * 3 + 2]);
        return sum + gone - 2 * Math.PI * Math.round(gone / (2 * Math.PI));
      }, 0);
      return ((turn / ids.length) * 180) / Math.PI;
    };
    expect(Math.abs(turnOf(knitting.rounds[0]) - turnOf(knitting.rounds[knitting.roundPieces.lastIndexOf("body")]))).toBeLessThan(5);
  });
});
