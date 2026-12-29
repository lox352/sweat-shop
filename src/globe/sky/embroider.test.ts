import { describe, expect, it } from "vitest";
import { sweaterById } from "../../compiler/designs";
import { buildSweater } from "../../compiler/engine/engine";
import { layable } from "../layable";
import { stars } from "./catalogue";
import { embroider, figures, metresOf } from "./embroider";
import { layOut } from "./lay";
import { publishedSky } from "./which";

const tension = { stitchesPer10cm: 28, roundsPer10cm: 32 };

describe("the constellations", () => {
  it("are all 88, each line from star to star", () => {
    // The Serpent is in two halves.
    expect(new Set(figures.map(({ id }) => id.slice(0, 3))).size).toBe(88);
    const ours = new Set(stars.map(({ dir }) => dir));
    const corners = figures.flatMap(({ lines }) => lines.flat());
    expect(corners.filter((corner) => !ours.has(corner as [number, number, number]))).toHaveLength(3);
    // Orion's has Betelgeuse in it, and Rigel.
    const orion = figures.find(({ id }) => id === "Ori")!.lines.flat();
    for (const magnitude of [0.18, 0.45]) expect(orion.some((corner) => stars.some((star) => star.dir === corner && star.magnitude === magnitude))).toBe(true);
  });

  it.each([["raglan", "k1"], ["round", "m"], ["fitted", "4xl"]])("are sewn from bead to bead on a jumper, each line in one piece: %s, %s", (made, size) => {
    const fabric = layable(buildSweater(sweaterById(`sky-${made}`)!, size).knitting, made, size, tension);
    const embroidery = embroider(fabric, publishedSky, tension);
    const { lines } = embroidery;
    expect(embroidery.figures).toBeGreaterThan(80);
    expect(lines.length).toBeGreaterThan(600);
    const beaded = new Set(layOut(fabric, publishedSky).at);
    const ends = lines.flatMap((line) => [line[0], line[line.length - 1]]);
    expect(ends.filter((i) => beaded.has(i)).length / ends.length).toBeGreaterThan(0.85);
    // Nothing on a rib, and never a leap from one stitch to the next.
    for (const line of lines) {
      expect(line.length).toBeGreaterThan(1);
      line.forEach((i, k) => {
        expect(fabric.edge[i]).toBe(-1);
        if (k > 0) expect(fabric.dir[i * 3] * fabric.dir[line[k - 1] * 3] + fabric.dir[i * 3 + 1] * fabric.dir[line[k - 1] * 3 + 1] + fabric.dir[i * 3 + 2] * fabric.dir[line[k - 1] * 3 + 2]).toBeGreaterThan(Math.cos((14 * Math.PI) / 180));
      });
    }
    expect(metresOf(embroidery)).toBeGreaterThan(60);
    expect(metresOf(embroidery)).toBeLessThan(180);
  });
});
