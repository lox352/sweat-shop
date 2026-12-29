import { describe, expect, it } from "vitest";
import { sweaterById } from "../../compiler/designs";
import { bottomUp } from "../../compiler/engine/bottom-up";
import { buildSweater } from "../../compiler/engine/engine";
import { beadOf, beadsIn } from "../../pattern/beads";
import type { SweaterStitches } from "../../pattern/knitted";
import { isFabric } from "../../pattern/Stitch";
import { HEIGHT, WIDTH } from "../cells";
import type { Fabric } from "../fabric";
import { layable } from "../layable";
import { rotationOf } from "../turn";
import { milkyWayCells, stars } from "./catalogue";
import { layOut } from "./lay";
import { type Sky, publishedSky } from "./which";

const tension = { stitchesPer10cm: 28, roundsPer10cm: 32 };
const kept = new Map<string, { knitted: SweaterStitches; fabric: Fabric }>();
/** A sky jumper in a size, knitted, and what a sky is laid on. */
const jumper = (made = "raglan", size = "m") => {
  const key = `${made} ${size}`;
  let found = kept.get(key);
  if (!found) {
    const knitted = buildSweater(sweaterById(`sky-${made}`)!, size);
    kept.set(key, (found = { knitted, fabric: layable(knitted.knitting, made.split("-")[0], size, tension) }));
  }
  return found;
};
// By how bright each is, and its bead: Achernar is as bright as Betelgeuse.
const betelgeuse = stars.find((one) => one.magnitude === 0.45 && one.bead === "4mm-copper")!;
const rigel = stars.find((one) => one.magnitude === 0.18)!;
const degrees = (a: ArrayLike<number>, b: ArrayLike<number>) => (Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180) / Math.PI;
/** Which way a stitch looks on the sky, as on a globe of the stars. */
const looks = ({ dir }: Fabric, i: number, sky: Sky) => {
  const m = rotationOf(sky);
  const [x, y, z] = [0, 1, 2].map((r) => m[r * 3] * dir[i * 3] + m[r * 3 + 1] * dir[i * 3 + 1] + m[r * 3 + 2] * dir[i * 3 + 2]);
  return [x, sky.outside ? y : -y, z];
};

describe("the sky", () => {
  it("has its stars, the brightest first, each a bead by its brightness and its colour", () => {
    expect(stars).toHaveLength(2851);
    expect(stars.every((one, i) => i === 0 || stars[i - 1].magnitude <= one.magnitude)).toBe(true);
    // Sirius, and Betelgeuse in Orion's shoulder.
    expect(stars[0]).toMatchObject({ magnitude: -1.44, bead: "4mm-white" });
    expect(degrees(betelgeuse.dir, [Math.cos(88.79 * (Math.PI / 180)) * 0.9916, Math.sin(88.79 * (Math.PI / 180)) * 0.9916, 0.129])).toBeLessThan(1);
  });

  it("has the Milky Way where it is, brightest in Sagittarius, and the other way about as it is seen from the Earth", () => {
    const at = (cells: Uint8Array, lat: number, lon: number) => cells[Math.floor(((90 - lat) / 180) * HEIGHT) * WIDTH + Math.floor(((lon + 180) / 360) * WIDTH)];
    const globe = milkyWayCells(true);
    const seen = milkyWayCells(false);
    // In Cygnus, 20h 30m and 40 north; and not at its poles.
    expect(at(globe, 40, 307.5 - 360)).toBeGreaterThan(0);
    expect(at(seen, 40, 360 - 307.5)).toBe(at(globe, 40, 307.5 - 360));
    expect(at(globe, 27.1, 192.9 - 360)).toBe(0);
    const brightest = globe.indexOf(5);
    expect(brightest).toBeGreaterThan(0);
  });
});

describe("the sky laid on a jumper", () => {
  it("puts each star on the stitch that looks nearest to it, once", () => {
    const { fabric } = jumper();
    const { at, beads, yarns } = layOut(fabric, publishedSky);
    expect(new Set(at).size).toBe(at.length);
    const bright = stars.filter((one) => one.magnitude < 5);
    // Those that are not are in the neck, or a hem or a cuff, or on a stitch with a brighter one.
    expect(at.length).toBeGreaterThan(bright.length * 0.9);
    expect(at.length).toBeLessThan(bright.length);
    expect(yarns.every((yarn) => yarn < 2)).toBe(true);
    // Sirius is laid first.
    expect(beads[0]).toBe("4mm-white");
    expect(degrees(looks(fabric, at[0], publishedSky), stars[0].dir)).toBeLessThan(1);
  });

  /** The same, the slow way: every stitch looked at for every star, on each sheet of the jumper that is asked of. */
  const slowly = (fabric: Fabric, sky: Sky, sheets: string[][]) => {
    const { dir, plain, pieces, round } = fabric;
    const [a, b, c, d, e, f, g, h, k] = rotationOf(sky);
    const found = new Map<number, string>();
    const on = sheets.map((sheet) => Array.from(plain.keys()).filter((i) => plain[i] && sheet.includes(pieces[round[i]])));
    for (const { dir: [x, there, z], magnitude, bead } of stars) {
      if (magnitude >= sky.faintest) break;
      const y = sky.outside ? there : -there;
      // The star as the jumper has it, rather than each stitch as the sky does.
      const [u, v, w] = [a * x + d * y + g * z, b * x + e * y + h * z, c * x + f * y + k * z];
      for (const places of on) {
        let best = Math.cos((3 * Math.PI) / 180);
        let nearest = -1;
        for (const i of places) {
          const towards = dir[i * 3] * u + dir[i * 3 + 1] * v + dir[i * 3 + 2] * w;
          if (towards > best) [best, nearest] = [towards, i];
        }
        if (nearest >= 0 && !found.has(nearest)) found.set(nearest, bead);
      }
    }
    return [...found];
  };
  const whole = [["yoke", "body", "sleeve-right", "sleeve-left"]];
  const apart = [["yoke", "body"], ["sleeve-right"], ["sleeve-left"]];

  it.each([
    ["as published", {}, whole],
    ["with a pole at the front, and leaning", { lat: 90, tilt: 37, faintest: 4 }, whole],
    ["as on a globe", { lat: -40, lon: 100, outside: true, faintest: 4 }, whole],
    ["seen from the chest, each sheet of it by itself", { map: "chest", faintest: 4 }, apart],
  ] as [string, Partial<Sky>, string[][]][])("finds among a few boxes of stitches what it would among all of them, star for star: %s", (_, how, sheets) => {
    const { fabric } = jumper("raglan", "k1");
    const sky = { ...publishedSky, ...how };
    const { at, beads } = layOut(fabric, sky);
    expect(at.length).toBeGreaterThan(300);
    expect(at.map((i, k) => [i, beads[k]])).toEqual(slowly(fabric, sky, sheets));
  });

  it("has Orion at the front as he stands in the sky, Betelgeuse up to the left as he is looked at and Rigel down to the right", () => {
    const { fabric, knitted } = jumper();
    const { at, beads } = layOut(fabric, publishedSky);
    const where = (one: typeof rigel) => at.find((i, k) => beads[k] === one.bead && degrees(looks(fabric, i, publishedSky), one.dir) < 0.6)!;
    const [red, blue] = [where(betelgeuse), where(rigel)];
    // y is towards the wearer's left, which is to the right as the front is looked at.
    expect(fabric.dir[red * 3 + 1]).toBeLessThan(0);
    expect(fabric.dir[blue * 3 + 1]).toBeGreaterThan(0);
    expect(fabric.dir[red * 3 + 2]).toBeGreaterThan(fabric.dir[blue * 3 + 2]);
    expect(knitted.stitches[fabric.ids[blue]].piece).toBe("body");
    // And on a globe of the stars, seen from outside, the other way about.
    const outside: Sky = { ...publishedSky, lon: 83.8, outside: true };
    const there = layOut(fabric, outside);
    const again = there.at.find((i, k) => there.beads[k] === betelgeuse.bead && degrees(looks(fabric, i, outside), betelgeuse.dir) < 0.6)!;
    expect(fabric.dir[again * 3 + 1]).toBeGreaterThan(0);
  });

  it("keeps the edges and the short rows all night, with no star on them", () => {
    const { fabric } = jumper();
    const { at, yarns } = layOut(fabric, { ...publishedSky, faintest: 5.5 });
    const { edge, round, short } = fabric;
    expect(short.some(Boolean)).toBe(true);
    for (let i = 0; i < yarns.length; i++) if (edge[i] >= 0 || short[round[i]]) expect(yarns[i]).toBe(0);
    for (const i of at) expect(edge[i] >= 0 || short[round[i]]).toBe(false);
  });

  it("knits a star instead, in a yarn of its own, on the very stitch that would have its bead", () => {
    const { fabric } = jumper();
    const { at } = layOut(fabric, publishedSky);
    const knitted = layOut(fabric, { ...publishedSky, stars: "yarn" });
    expect(knitted.at).toEqual([]);
    expect(Array.from(knitted.yarns).flatMap((yarn, i) => (yarn === 2 ? [i] : []))).toEqual([...at].sort((a, b) => a - b));
  });

  it("has fewer stars the brighter they must be, and less of the Milky Way the nearer its heart its edge is", () => {
    const { fabric } = jumper();
    const howMany = (sky: Partial<Sky>) => layOut(fabric, { ...publishedSky, ...sky }).at.length;
    expect(howMany({ faintest: 3 })).toBeLessThan(howMany({ faintest: 4 }));
    expect(howMany({ faintest: 4 })).toBeLessThan(howMany({}));
    const milky = (sky: Partial<Sky>) => layOut(fabric, { ...publishedSky, ...sky }).yarns.reduce((sum, yarn) => sum + yarn, 0);
    const edges = [1, 2, 3, 4, 5].map((edge) => milky({ edge }));
    expect(edges.every((one, i) => i === 0 || one < edges[i - 1])).toBe(true);
    // Faded, it is some of the widest.
    expect(milky({ faded: true })).toBeLessThan(edges[0]);
    expect(milky({ faded: true })).toBeGreaterThan(edges[0] * 0.25);
  });

  it("puts every bead on a plain knit stitch, from the bottom up as well", () => {
    for (const [made, size] of [["raglan", "m"], ["raglan-plain", "k1"], ["fitted", "4xl"], ["round", "k3"], ["round-plain", "s"]]) {
      const { knitted, fabric } = jumper(made, size);
      const up = bottomUp(knitted);
      // Every stitch that could have one, and not only those that do as published: a sky can be turned any way.
      const sides = up.stitches.filter(isFabric);
      up.twins!.fabric.forEach((twin, k) => {
        if (fabric.plain[twin]) expect(sides[k].type, `${made} ${size}, stitch ${fabric.ids[twin]}`).toBe("k1");
      });
      expect(beadsIn(up.stitches)).toEqual(beadsIn(knitted.stitches));
      expect(beadsIn(knitted.stitches).every(({ bead }) => beadOf(bead.id) === bead)).toBe(true);
    }
  });
});
