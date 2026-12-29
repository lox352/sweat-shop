import type { Tension } from "../../pattern/design";
import { settled } from "../cells";
import type { Fabric } from "../fabric";
import { rotationOf } from "../turn";
import { stars } from "./catalogue";
import figureText from "./figures.txt?raw";
import { nearest, sheetsFor, sheetsOf } from "./lay";
import type { Sky } from "./which";

/**
 * The constellations' stick figures, embroidered over a jumper once it is
 * knitted: a straight line of chain stitch from each star to the next.
 *
 * None of it is knitting, so none of it is in a pattern. It is worked out from
 * the jumper and the sky on it, whenever it is wanted.
 */

type Direction = readonly [number, number, number];

const D = Math.PI / 180;
/** Every figure: each of its lines, from star to star. As d3-celestial has them: see catalogue. A corner that is none of the catalogue's stars is written as its place. */
export const figures: { id: string; lines: Direction[][] }[] = figureText
  .trim()
  .split("\n")
  .map((row) => row.split(/ (.*)/))
  .map(([id, drawn]) => ({
    id,
    lines: drawn
      .split(",")
      .map((line) =>
        line.split(" ").map((corner): Direction => {
          if (!corner.includes("/")) return stars[Number(corner)].dir;
          const [ra, dec] = corner.split("/").map(Number);
          return [Math.cos(dec * D) * Math.cos(ra * D), Math.cos(dec * D) * Math.sin(ra * D), Math.sin(dec * D)];
        }),
      ),
  }));

/** How much of a line is looked up at a time, in degrees: well under a stitch. */
const STEP = 0.3;
/** The furthest a line's next stitch can be from its last and be the same line going on, in stitches. */
const APART = 3;
/** And from a star, which is on the nearest stitch that can have one: beside an increase, or a round over it. */
const FROM_STAR = 5;

/** What is embroidered on a jumper. */
export interface Embroidery {
  /**
   * Its straight lines, each as the stitches it passes over from one end to
   * the other, by their places in the fabric. Only the ends are sewn to, each
   * a star or where the line leaves the knitting: the rest say where a
   * straight line lies on a jumper that is not flat.
   */
  lines: number[][];
  /** How many constellations have any of theirs on it. */
  figures: number;
  /** How many lengths of yarn they are sewn with: a line that goes on from the star the last came to is sewn with the same one. */
  threads: number;
  /** How long the lines are, all together, in centimetres. */
  cm: number;
}

/** A stitch beside another, and which way it is: one along the round, or one up or down. */
interface Beside {
  to: number;
  along: number;
  up: number;
}
/** The stitches beside each: along its round, under it and over it. */
const besideOf = ({ round, below, short }: Fabric): Beside[][] => {
  const beside: Beside[][] = Array.from(below, () => []);
  const join = (a: number, b: number, along: number, up: number) => {
    beside[a].push({ to: b, along, up });
    beside[b].push({ to: a, along: -along, up: -up });
  };
  for (let from = 0, i = 1; i <= round.length; i++) {
    if (i < round.length && round[i] === round[from]) {
      join(i - 1, i, 1, 0);
      continue;
    }
    if (!short[round[from]] && i - from > 2) join(i - 1, from, 1, 0);
    from = i;
  }
  below.forEach((under, i) => under >= 0 && join(i, under, 0, 1));
  return beside;
};

/** How far one stitch is from another, along and up, going from stitch to stitch: nothing, where that is further than it can be. */
const between = (beside: Beside[][], from: number, to: number, apart: number): { along: number; up: number } | undefined => {
  let edge = [{ to: from, along: 0, up: 0 }];
  const seen = new Set([from]);
  for (let away = 0; away < apart; away++) {
    const next: Beside[] = [];
    for (const at of edge)
      for (const one of beside[at.to]) {
        if (seen.has(one.to)) continue;
        const there = { to: one.to, along: at.along + one.along, up: at.up + one.up };
        if (one.to === to) return there;
        seen.add(one.to);
        next.push(there);
      }
    edge = next;
  }
  return undefined;
};

/** The figures of a sky on a fabric, knitted at a tension: on each of its sheets where its stars are, as a line is from one to another. */
export const embroider = (fabric: Fabric, sky: Sky, { stitchesPer10cm, roundsPer10cm }: Tension): Embroidery => {
  const { dir, edge, round } = fabric;
  const beside = besideOf(fabric);
  const inside = Array.from(edge, (one) => one < 0);
  const under = sheetsOf(fabric, inside);
  const starred = sheetsFor(fabric, sky);
  const sheets = starred.length === 1 ? [under.all] : under.each;
  // As far from a line as a stitch beside it can look, by the round that has the fewest to go round it.
  const most = Math.max(...round.reduce((count, r) => (count[r]++, count), new Array<number>(fabric.rounds).fill(0)));
  const near = Math.cos(Math.min(3, Math.max(1.2, 540 / most)) * D);
  const [a, b, c, d, e, f, g, h, k] = settled(rotationOf(sky));
  /** Back from the sky to the jumper: see layOut. */
  const onJumper = ([x, there, z]: Direction): Direction => {
    const y = sky.outside ? there : -there;
    return [a * x + d * y + g * z, b * x + e * y + h * z, c * x + f * y + k * z];
  };
  const lines: number[][] = [];
  let [cm, threads] = [0, 0];
  const shown = new Set<string>();
  sheets.forEach((sheet, which) => {
    for (const { id, lines: drawn } of figures)
      for (const line of drawn) {
        const corners = line.map(onJumper);
        // The stitch a corner's star is on, as it is laid.
        const stitched = corners.map(([x, y, z]) => nearest(dir, starred[which], x, y, z));
        for (let n = 0; n + 1 < corners.length; n++) {
          const [from, to] = [corners[n], corners[n + 1]];
          const angle = Math.acos(Math.max(-1, Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2])));
          const steps = Math.max(1, Math.ceil(angle / (STEP * D)));
          const sin = Math.sin(angle) || 1;
          let path: number[] = [];
          let [along, up] = [0, 0];
          /** `atStar`, where it goes no further because it has come to its star. A scrap that comes from none and goes to none is not worth the sewing. */
          let fromStar = stitched[n] >= 0;
          const close = (atStar: boolean) => {
            if (path.length > (fromStar || atStar ? 1 : 3)) {
              const before = lines[lines.length - 1];
              if (!before || before[before.length - 1] !== path[0]) threads++;
              lines.push(path);
              shown.add(id.slice(0, 3));
              cm += Math.hypot((along * 10) / stitchesPer10cm, (up * 10) / roundsPer10cm);
            }
            path = [];
            [along, up] = [0, 0];
            fromStar = false;
          };
          for (let t = 0; t <= steps; t++) {
            // Along the great circle, and at either end the star's own stitch, where it has one.
            const p = angle ? Math.sin((1 - t / steps) * angle) / sin : 1 - t / steps;
            const q = angle ? Math.sin((t / steps) * angle) / sin : t / steps;
            const star = t === 0 ? stitched[n] : t === steps ? stitched[n + 1] : -1;
            const on = star >= 0 ? star : nearest(dir, sheet, p * from[0] + q * to[0], p * from[1] + q * to[1], p * from[2] + q * to[2], near);
            const last = path[path.length - 1];
            if (on < 0) {
              close(false);
              continue;
            }
            if (on === last) continue;
            const step = last === undefined ? undefined : between(beside, last, on, star >= 0 || (path.length === 1 && fromStar) ? FROM_STAR : APART);
            // Back where it just was: between two stitches, and no step, unless that is where its star is.
            if (path.length > 1 && path[path.length - 2] === on) {
              if (star < 0 || !step) continue;
              path.pop();
              along += step.along;
              up += step.up;
              continue;
            }
            if (step) {
              along += step.along;
              up += step.up;
            } else if (last !== undefined) close(false);
            path.push(on);
          }
          close(stitched[n + 1] >= 0);
        }
      }
  });
  return { lines, figures: shown.size, threads, cm };
};

/** The yarn it takes, in metres, in chain stitch: four times as long as its lines, and 10cm at either end of each length to fasten off; and a tenth to spare, as the knitting has. */
export const metresOf = ({ threads, cm }: Embroidery): number => Math.ceil(((cm * 4 + threads * 20) / 100) * 1.1);
