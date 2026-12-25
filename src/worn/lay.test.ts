import { describe, expect, it } from "vitest";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { isFabric } from "../pattern/Stitch";
import { settle } from "../physics/solver";
import { testBody } from "../physics/test-body";
import { atTension } from "../reading/tension";
import { lay } from "./lay";
import { surfacesOf } from "./surfaces";
import { readWorn, writeWorn } from "./worn";

const built = buildSweater(testSweater, "one");
const { knitting, stitches } = built;
const tension = { stitchesPer10cm: 5, roundsPer10cm: 5.7 };
const { positions, clearOf } = settle(knitting, tension, testBody(), { mostSeconds: 0.5 });
const worn = surfacesOf(knitting, tension, positions, clearOf);
const pieceOf = new Map(knitting.rounds.flatMap((round, index) => round.map((id) => [id, knitting.roundPieces[index]] as const)));
const idsOf = (piece: string) => stitches.filter((stitch) => isFabric(stitch) && pieceOf.get(stitch.id) === piece).map((stitch) => stitch.id);
const between = (a: ArrayLike<number>, b: ArrayLike<number>, id: number) => Math.hypot(...[0, 1, 2].map((axis) => a[id * 3 + axis] - b[id * 3 + axis]));

describe("the shape a sweater is worn in", () => {
  it("has every piece, and is read back from its file as it was, to a tenth of a millimetre", () => {
    const back = readWorn(Uint8Array.from(writeWorn(worn)).buffer);
    expect(Object.keys(back).sort()).toEqual(["body", "sleeve-left", "sleeve-right", "yoke"]);
    for (const [piece, surface] of Object.entries(worn)) {
      expect([back[piece].rows, back[piece].cols]).toEqual([surface.rows, surface.cols]);
      surface.points.forEach((value, index) => expect(Math.abs(back[piece].points[index] - value)).toBeLessThan(0.0051));
    }
  });

  it("has the knitting it was made of laid back on it where it was", () => {
    const laid = lay(knitting, tension, worn);
    expect(laid.every(Number.isFinite)).toBe(true);
    const off = stitches.filter(isFabric).map(({ id }) => between(laid, positions, id)).sort((a, b) => a - b);
    // Its stitches are 2cm wide.
    expect(off[off.length >> 1]).toBeLessThan(0.3);
    expect(off[Math.floor(off.length * 0.95)]).toBeLessThan(1);
  });

  it("puts what is no stitch where the stitch before it is", () => {
    const laid = lay(knitting, tension, worn);
    for (const { id } of stitches.filter((stitch) => stitch.id > 0 && !isFabric(stitch))) expect(between(laid, laid.map((_, index) => laid[index - 3] ?? 0), id)).toBe(0);
  });

  it("has the same stitches at a looser tension laid as the bigger sweater they make, and at a tighter as the smaller", () => {
    const at = (scale: number) => {
      const other = { stitchesPer10cm: tension.stitchesPer10cm / scale, roundsPer10cm: tension.roundsPer10cm / scale };
      return lay(atTension(built, other).knitting, other, worn);
    };
    const [tight, same, loose] = [at(0.85), at(1), at(1.15)];
    const lowest = (laid: Float32Array) => Math.min(...idsOf("body").map((id) => laid[id * 3 + 1]));
    expect(lowest(loose)).toBeLessThan(lowest(same) - 0.5);
    expect(lowest(tight)).toBeGreaterThan(lowest(same) + 0.5);
    // The pieces stay joined: the body's first round no further from the yoke's stitches it was worked into than a stitch or so more.
    for (const laid of [tight, loose]) {
      for (const id of idsOf("body")) {
        for (const below of stitches[id].links.filter((link) => pieceOf.get(link) === "yoke")) {
          const gap = Math.hypot(...[0, 1, 2].map((axis) => laid[id * 3 + axis] - laid[below * 3 + axis]));
          expect(gap, `stitch ${id}`).toBeLessThan(2.5 * 2);
        }
      }
    }
  });

  it("has a sweater much too big hang in front and behind, where there are arms to either side, and its sleeves away from the body", () => {
    const at = (scale: number) => {
      const other = { stitchesPer10cm: tension.stitchesPer10cm / scale, roundsPer10cm: tension.roundsPer10cm / scale };
      return lay(atTension(built, other).knitting, other, worn);
    };
    const [same, loose] = [at(1), at(1.35)];
    /** How far a piece's lower half reaches: across the wearer, and from front to back. */
    const reachOf = (laid: Float32Array, piece: string) => {
      const ids = idsOf(piece);
      const low = ids.slice(ids.length >> 1);
      const [x, z] = [0, 2].map((axis) => low.map((id) => laid[id * 3 + axis]));
      return { furthest: Math.max(...x.map(Math.abs)), deep: Math.max(...z) - Math.min(...z) };
    };
    const [body, sleeve] = [reachOf(loose, "body"), reachOf(loose, "sleeve-left")];
    expect(body.deep).toBeGreaterThan(reachOf(same, "body").deep * 1.35);
    expect(sleeve.furthest).toBeGreaterThan(reachOf(same, "sleeve-left").furthest + 1);
  });
});
