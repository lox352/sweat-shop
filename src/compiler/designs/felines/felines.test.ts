import { describe, expect, it } from "vitest";
import { buildSweater } from "../../engine/engine";
import { kinds } from "../../../pattern/kinds";
import raglan from "../feline-raglan";
import yoke from "../feline-yoke";
import { measured } from "../wool-week/strips/design";
import { type Knitted, countsOf, cuffBandOf, felineOn, gauge, hemRow, knit } from "./knit";
import { cuffBand, cuffCreature, hemBand, hemCreature, hemGap, mirrored, neckBands, sleeveFeline } from "./motifs";
import { CREAM, GROUND, RED, type FelineId, drawFeline, rasterFeline } from "./raster";
import { faceCells } from "./face";
import { CannotTidy, type Gauge, type Point, offset, stitcher } from "./geometry";
import { tidy, tidying } from "./tidy";
import model from "./model.json";

/** Groups of cells of one code, touching at edges or corners, within a part of a grid: each its cells, [row, stitch]. */
const groupsOf = (grid: number[][], code: number, rows: [number, number], cols: [number, number]): number[][][] => {
  const seen = new Set<string>();
  const out: number[][][] = [];
  for (let r = rows[0]; r < rows[1]; r++)
    for (let c = cols[0]; c < cols[1]; c++) {
      if (grid[r][c] !== code || seen.has(`${r},${c}`)) continue;
      const group = [[r, c]];
      const stack = [[r, c]];
      seen.add(`${r},${c}`);
      while (stack.length) {
        const [y, x] = stack.pop()!;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const [yy, xx] = [y + dy, x + dx];
            if (yy < rows[0] || yy >= rows[1] || xx < cols[0] || xx >= cols[1] || grid[yy][xx] !== code || seen.has(`${yy},${xx}`)) continue;
            seen.add(`${yy},${xx}`);
            stack.push([yy, xx]);
            group.push([yy, xx]);
          }
      }
      out.push(group);
    }
  return out;
};
const groups = (grid: number[][], code: number, rows: [number, number], cols: [number, number]): number => groupsOf(grid, code, rows, cols).length;

/**
 * The felines at the patterns' tension, at the sizes the jumpers give them,
 * and at knitters' own, as a jumper worked out again for one draws them: rows
 * short for their width, and tall.
 */
const drawings: [number, Gauge][] = [
  ...[108, 126, 142, 164].map((width) => [width, gauge] as [number, Gauge]),
  [100, { stitches: 2.6, rounds: 3.8 }],
  [150, { stitches: 4, rounds: 5.8 }],
  [120, { stitches: 3.6, rounds: 3.6 }],
  [96, { stitches: 2.8, rounds: 3 }],
];
/** A drawing's size, and its tension if not the patterns'. */
const named = (width: number, g: Gauge) => (g === gauge ? `${width} stitches wide` : `${width} stitches wide at ${Math.round(g.stitches * 10)}/${Math.round(g.rounds * 10)}`);

/** A round of the hem's band in the creature's own codes: "." red, "c" cream, "G" gold. */
const hemCodes = (slots: string[]): string => slots.map((slot) => ({ B: ".", C: "c", D: "G" })[slot] ?? "?").join("");

/** Where each of the hem's creatures begins, a stitch of the round, in its rows of them: each a round from its beginning. */
const creaturesIn = (rows: string[]): number[] => {
  const n = rows[0].length;
  const starts: number[] = [];
  for (let s = 0; s < n; s++) if (hemCreature.every((line, t) => [...line].every((ch, x) => rows[t][(s + x) % n] === ch))) starts.push(s);
  return starts;
};

/** Where the round begins in a hem creature over its beginning: at the back of its upper front foot, its first row's first run of gold. */
const footsBack = hemCreature[0].indexOf(".", hemCreature[0].indexOf("G"));

describe("the felines, drawn at a size", () => {
  for (const id of ["left", "right"] as const) {
    for (const [width, g] of drawings) {
      const { grid, height } = drawFeline(id, width, g);
      const [x0, y0, x1, y1] = model[id].box;
      // Where on the drawing a part of the model is: its stitch and row.
      const at = ([x, y]: number[]) => [Math.floor(((x - x0) * width) / (x1 - x0)), Math.floor(((y - y0) * height) / (y1 - y0))];

      it(`draws the ${id} one ${named(width, g)} as tall as its picture is at its tension, a stitch's width to a row's height`, () => {
        expect(grid.length).toBe(height);
        expect(grid.every((row) => row.length === width)).toBe(true);
        expect(height).toBe(Math.round(((y1 - y0) * width * g.rounds) / ((x1 - x0) * g.stitches)));
        // Red, the ground and the cream, and nothing else.
        expect(new Set(grid.flat())).toEqual(new Set([GROUND, RED, CREAM]));
      });

      it(`gives the ${id} one's hands their claws ${named(width, g)}, alike, apart: four where there is room, as on the tunic`, () => {
        for (const hand of model[id].hands) {
          const xs = hand.flat().map((p) => at(p)[0]);
          const ys = hand.flat().map((p) => at(p)[1]);
          const rows: [number, number] = [Math.min(...ys) - 1, Math.max(...ys) + 2];
          const cols: [number, number] = [Math.max(0, Math.min(...xs) - 2), Math.min(width, Math.max(...xs) + 3)];
          // Each a chevron of its own, never run into the next; all four at the larger sizes, three where a hand is small.
          const n = groups(grid, CREAM, rows, cols);
          expect(n).toBeGreaterThanOrEqual(width >= 120 ? 4 : 3);
          expect(n).toBeLessThanOrEqual(4);
        }
      });

      it(`nests the ${id} one's feet's claws five deep ${named(width, g)} where a foot has the rows for them, a row of red between each two`, () => {
        model[id].feet.forEach((foot, f) => {
          const xs = foot.flat().map((p) => at(p)[0]);
          const ys = foot.flat().map((p) => at(p)[1]);
          const rows: [number, number] = [Math.max(0, Math.min(...ys) - 1), Math.min(height, Math.max(...ys) + 2)];
          const cols: [number, number] = [Math.max(0, Math.min(...xs) - 2), Math.min(width, Math.max(...xs) + 3)];
          // Five claws, none touching the next, each ending along the foot's sole two rows below the one inside it: at a
          // tension whose rows are tall for their width, a small foot may have the rows for only four.
          const claws = groupsOf(grid, CREAM, rows, cols);
          expect(claws.length, `foot ${f}`).toBeGreaterThanOrEqual(g === gauge ? 5 : 4);
          expect(claws.length, `foot ${f}`).toBeLessThanOrEqual(5);
          const ends = claws.map((cells) => Math.max(...cells.map(([r]) => r))).sort((a, b) => a - b);
          ends.slice(1).forEach((r, i) => expect(r - ends[i], `foot ${f}`).toBe(2));
          // And under each claw's end, red: between it and the next claw's, and under the last, the sole.
          for (const cells of claws) {
            const end = Math.max(...cells.map(([r]) => r));
            for (const [r, c] of cells) if (r === end) expect(grid[r + 1][c], `foot ${f}: under ${c}, ${r}`).toBe(RED);
          }
        });
      });

      it(`keeps every claw of the ${id} one on red ${named(width, g)}: no claw stitch beside the ground`, () => {
        for (const part of [...model[id].hands, ...model[id].feet]) {
          const xs = part.flat().map((p) => at(p)[0]);
          const ys = part.flat().map((p) => at(p)[1]);
          for (let r = Math.min(...ys); r <= Math.max(...ys); r++)
            for (let c = Math.max(0, Math.min(...xs)); c <= Math.min(width - 1, Math.max(...xs)); c++) {
              if (grid[r]?.[c] !== CREAM) continue;
              for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) expect(grid[r + dr]?.[c + dc], `${r},${c}`).not.toBe(GROUND);
            }
        }
      });
    }
  }
});

describe("the felines, tidied as pixel art", () => {
  /** A feline tidied, and where its face's middle and whiskers are. */
  const tidied = (id: FelineId, width: number, g: Gauge) => tidy(id, width, g, rasterFeline(id, width, g, { hands: tidying[id].tracedHands, feet: false }).grid);
  /** A tidied feline's eye round its model's eye's middle: the grid, the eye's box, and its stitches across and rows down. */
  const eyeAt = (id: FelineId, width: number, g: Gauge) => {
    const { grid, mid } = tidied(id, width, g);
    const [c0, r0, c1, r1] = faceCells(id, width, g, mid).box;
    const ring = model[id].eyes[0].ring.map(stitcher(id, width, g));
    const [x, y] = [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
    const span = (cells: number[][], i: number) => [Math.min(...cells.map((p) => p[i])), Math.max(...cells.map((p) => p[i]))];
    const eye = groupsOf(grid, CREAM, [r0, r1 + 1], [c0, c1 + 1]).find((cells) => {
      const [[top, bottom], [left, right]] = [span(cells, 0), span(cells, 1)];
      return top <= y && y <= bottom + 1 && left <= x && x <= right + 1;
    })!;
    const [[top, bottom], [left, right]] = [span(eye, 0), span(eye, 1)];
    return { grid, top, bottom, left, right, wide: right - left + 1, tall: bottom - top + 1 };
  };
  /** Where the head is narrower on the right above the whiskers than on the left: the right top whisker mirrored misses it going up. */
  const narrower: [number, Gauge] = [106, { stitches: 2.8, rounds: 3 }];

  for (const id of ["left", "right"] as const)
    it(`draws the ${id} one tidied, its face the same either side of its middle`, () => {
      for (const [width, g] of drawings) {
        const { grid, mid } = tidied(id, width, g);
        expect(drawFeline(id, width, g).grid, named(width, g)).toEqual(grid);
        for (const [c, r] of faceCells(id, width, g, mid).cells) expect(grid[r][2 * mid - c], `${named(width, g)}: ${c}, ${r}`).toBe(grid[r][c]);
      }
    });

  it("draws the whites of the ears as two even triangles alike, in red all round, whatever the size and tension", () => {
    // A knitter's own among them, whose ears were a stitch or two out on one side; and down to the smallest drawn tidied.
    const more: [number, Gauge][] = [[136, { stitches: 2.7, rounds: 2.7 }], [142, { stitches: 2.7, rounds: 2.7 }], [90, { stitches: 2.4, rounds: 3.2 }], [68, { stitches: 2.8, rounds: 3 }], [65, gauge], [65, { stitches: 2.2, rounds: 3.4 }]];
    for (const id of ["left", "right"] as const)
      for (const [width, g] of [...drawings, ...more]) {
        const { grid } = tidied(id, width, g);
        const [one, other] = model[id].ears.map((ear) => {
          const pts = ear.map(stitcher(id, width, g));
          const [x, y] = [0, 1].map((axis) => [Math.min(...pts.map((p) => p[axis])), Math.max(...pts.map((p) => p[axis]))]);
          const middle = [(y[0] + 2 * y[1]) / 3, (x[0] + x[1]) / 2];
          const white = groupsOf(grid, CREAM, [Math.max(0, Math.floor(y[0]) - 2), Math.ceil(y[1]) + 2], [Math.floor(x[0]) - 2, Math.ceil(x[1]) + 2]).find((cells) => cells.some(([r, c]) => Math.hypot(r + 0.5 - middle[0], c + 0.5 - middle[1]) < 2))!;
          const rows = [...new Set(white.map(([r]) => r))].sort((a, b) => a - b).map((r) => white.filter((cell) => cell[0] === r).map(([, c]) => c).sort((a, b) => a - b));
          for (const [r, c] of white) for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) expect(grid[r + dr][c + dc], `the ${id} one's, ${named(width, g)}: beside ${c}, ${r}`).not.toBe(GROUND);
          return { top: Math.min(...white.map(([r]) => r)), rows };
        });
        const what = `the ${id} one's, ${named(width, g)}`;
        const wide = one.rows.map((row) => row.length);
        // Alike, and level with each other.
        expect(other.rows.map((row) => row.length), what).toEqual(wide);
        expect(other.top, what).toBe(one.top);
        // Each from a point, no row narrower than the one above it, and every row whole and on the ear's own middle.
        expect(wide[0], what).toBe(1);
        expect(wide.length, what).toBeGreaterThan(1);
        wide.slice(1).forEach((n, i) => expect(n, what).toBeGreaterThanOrEqual(wide[i]));
        expect(wide[wide.length - 1], what).toBeGreaterThanOrEqual(3);
        for (const { rows } of [one, other]) for (const row of rows) {
          expect(row[row.length - 1] - row[0], what).toBe(row.length - 1);
          expect(row[0] + row[row.length - 1], what).toBe(2 * rows[0][0]);
        }
      }
  });

  it("draws each eye as wide as its model's, whatever the tension", () => {
    // As many stitches across as the model's eye's outer edge spans: how tall its rows are is the tension's to say.
    for (const id of ["left", "right"] as const)
      for (const [width, g] of [...drawings, [100, { stitches: 1.6, rounds: 7.6 }] as [number, Gauge]]) {
        const st = stitcher(id, width, g);
        const across =
          model[id].eyes.reduce((s, e) => {
            const xs = offset(e.ring as Point[], e.width / 2).map((p) => st(p)[0]);
            return s + Math.max(...xs) - Math.min(...xs);
          }, 0) / 2;
        expect(Math.abs(eyeAt(id, width, g).wide - across), `the ${id} one's, ${named(width, g)}`).toBeLessThanOrEqual(0.5);
      }
  });

  it("draws each eye as much taller than wide as its model's is at the tension", () => {
    for (const id of ["left", "right"] as const) {
      // As tall as wide at the patterns' tension, as the model's eyes are there; taller where rows are shorter for their width, and shorter where taller.
      const even = eyeAt(id, 142, gauge);
      expect(even.tall, `the ${id} one's, at the patterns' tension`).toBe(even.wide);
      const short = eyeAt(id, 164, { stitches: 2.6, rounds: 3.8 });
      expect(short.tall, `the ${id} one's, rows short for their width`).toBeGreaterThan(short.wide);
      const tall = eyeAt(id, 142, { stitches: 3.6, rounds: 3.6 });
      expect(tall.tall, `the ${id} one's, rows tall for their width`).toBeLessThan(tall.wide);
    }
  });

  it("leaves the back one's hands as they are traced, stitch for stitch", () => {
    for (const [width, g] of drawings) {
      const { grid } = drawFeline("right", width, g);
      const traced = rasterFeline("right", width, g).grid;
      const st = stitcher("right", width, g);
      for (const hand of model.right.hands) {
        const pts = hand.flat().map(st);
        const [c0, c1] = [Math.max(0, Math.floor(Math.min(...pts.map((p) => p[0]))) - 3), Math.min(width - 1, Math.ceil(Math.max(...pts.map((p) => p[0]))) + 3)];
        const [r0, r1] = [Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1]))) - 3), Math.min(grid.length - 1, Math.ceil(Math.max(...pts.map((p) => p[1]))) + 3)];
        for (let r = r0; r <= r1; r++) expect(grid[r].slice(c0, c1 + 1), `${width}, row ${r}`).toEqual(traced[r].slice(c0, c1 + 1));
      }
    }
  });

  it("runs the back one's right ear's outer edge straight on into its top whisker", () => {
    // And where it used to jog: the band under the ear a stitch short of the line in the whiskers' top row, the band
    // reaching further than the ear and so hiding it a stitch in, or the ear's foot flared out past the line.
    const jogged: [number, Gauge][] = [
      [140, { stitches: 3.6, rounds: 3.6 }],
      [118, { stitches: 2.8, rounds: 3 }],
      [162, { stitches: 2.8, rounds: 3 }],
      [200, { stitches: 3.6, rounds: 3.6 }],
    ];
    for (const [width, g] of [...drawings, ...jogged]) {
      const { grid, mid, whiskers } = tidied("right", width, g);
      expect(whiskers, `${named(width, g)}: its whiskers drawn again`).toBeDefined();
      const { top, line, right } = whiskers!;
      // The ear's lowest row: the first above the band under it, the head solid from the middle out.
      let foot = top - 1;
      while (grid[foot][mid + 1] !== GROUND) foot--;
      // From six rows up the ear, through the band under it, down to the whisker's tip, the head's farthest stitch out on the right is on the line.
      for (let r = foot - 5; r <= right[0][0][1]; r++) {
        const o = Math.ceil((line + r) / 2);
        let far = 0;
        for (let k = 1; k < o + 5 && mid + k < width; k++) if (grid[r][mid + k] !== GROUND) far = k;
        expect(far, `${named(width, g)}, row ${r}`).toBe(o);
      }
    }
  });

  it("tidies the back one's whiskers where the head is narrower on the right above them than on the left", () => {
    // Mirrored, the right top whisker misses the head going up; the ear's foot taken in a stitch to it, it meets it.
    const [width, g] = narrower;
    const { grid, whiskers } = tidied("right", width, g);
    expect(whiskers).toBeDefined();
    expect(drawFeline("right", width, g).grid).toEqual(grid);
  });

  it("draws the back one's whiskers alike either side, each clear of the head but where it grows from it", () => {
    for (const [width, g] of [...drawings, narrower]) {
      const { grid, mid, whiskers } = tidied("right", width, g);
      expect(whiskers, `${named(width, g)}: its whiskers drawn again`).toBeDefined();
      const { left, right } = whiskers!;
      expect(right.length).toBe(left.length);
      // Each the other's mirror, but the right's top one, which runs on from the ear.
      left.slice(1).forEach((run, i) => expect(right[i + 1], `${width}, whisker ${i + 1}`).toEqual(run.map(([c, r]) => [2 * mid - c, r])));
      for (const run of [...left, ...right]) {
        const own = new Set(run.map(([c, r]) => `${c},${r}`));
        const root = Math.min(...run.map(([, r]) => r));
        expect(run.length, `${width}: a whisker at least two steps long`).toBeGreaterThanOrEqual(4);
        for (const [c, r] of run) {
          expect(grid[r][c]).toBe(RED);
          // But at its root, nothing beside it; and no stitch of the ground shut in beside it.
          for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++) {
              const [cc, rr] = [c + dc, r + dr];
              if (own.has(`${cc},${rr}`)) continue;
              if (r > root + 1) expect(grid[rr][cc], `${width}: beside ${c}, ${r}`).toBe(GROUND);
              if (grid[rr][cc] === GROUND)
                expect(
                  [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => grid[rr + y][cc + x] === GROUND),
                  `${width}: ${cc}, ${rr} shut in`,
                ).toBe(true);
            }
        }
      }
    }
  });

  it("leaves the back one's whiskers as traced where they can't be tidied, and tidies the rest", () => {
    // Too short to stand clear of the head; or, at a tension far from any knitter's, the ear's foot more than a stitch out
    // from where the top one would leave the head - taken in further, the band under it and the ear above would stand out.
    for (const [width, g] of [[80, gauge], [100, { stitches: 1.6, rounds: 7.6 }]] as [number, Gauge][]) {
      const { grid, mid, whiskers } = tidied("right", width, g);
      expect(whiskers, named(width, g)).toBeUndefined();
      expect(drawFeline("right", width, g).grid).toEqual(grid);
      const face = faceCells("right", width, g, mid);
      for (const [c, r] of face.cells) expect(grid[r][2 * mid - c], `${named(width, g)}: ${c}, ${r}`).toBe(grid[r][c]);
      // Beside the face, down to its chin, as traced.
      const traced = rasterFeline("right", width, g).grid;
      const [c0, , c1, r1] = face.box;
      for (let r = 0; r <= r1; r++) expect([...grid[r].slice(0, c0), ...grid[r].slice(c1 + 1)], `${named(width, g)}: row ${r}`).toEqual([...traced[r].slice(0, c0), ...traced[r].slice(c1 + 1)]);
    }
  });

  it("rings each eye whole round its middle - the front one's of the ground, the back one's a red pupil", () => {
    // Down to the smallest a size knits them at - 66 stitches, an XL's round yoke at 20 stitches and 28 rounds to 10cm -
    // and at a tension far from any knitter's, its rows so short its eyes are many rows taller than they are wide.
    const more: [number, Gauge][] = [[66, { stitches: 2, rounds: 2.8 }], [100, { stitches: 1.6, rounds: 7.6 }]];
    for (const id of ["left", "right"] as const)
      for (const [width, g] of [...drawings, ...more]) {
        // From the eye's middle, everything reached without crossing its ring: in the ring, and of the middle's colour.
        const { grid, top, bottom, left, right } = eyeAt(id, width, g);
        const start = [Math.floor((top + bottom) / 2), Math.floor((left + right) / 2)];
        const [stack, seen] = [[start], new Set([`${start}`])];
        while (stack.length) {
          const [r, c] = stack.pop()!;
          expect(grid[r][c], `the ${id} one's, ${named(width, g)}: ${c}, ${r}`).toBe(id === "left" ? GROUND : RED);
          expect(top < r && r < bottom && left < c && c < right, `the ${id} one's, ${named(width, g)}: its ring open at ${c}, ${r}`).toBe(true);
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const next = [r + dr, c + dc];
            if (grid[next[0]][next[1]] === CREAM || seen.has(`${next}`)) continue;
            stack.push(next);
            seen.add(`${next}`);
          }
        }
      }
  });

  it("draws a feline too small for its eyes' rings as its model draws it", () => {
    // No room for the front one's eyes' middles at 40 stitches; for the back one's red pupils at 64.
    for (const [id, width] of [["left", 40], ["right", 64]] as const) {
      expect(() => tidied(id, width, gauge), `the ${id} one`).toThrow(CannotTidy);
      expect(drawFeline(id, width, gauge).grid, `the ${id} one`).toEqual(rasterFeline(id, width, gauge).grid);
    }
  });
});

describe("the small motifs", () => {
  it("draws the hem's creature 36 stitches by 23 rows, in the band's red, gold and cream", () => {
    expect(hemCreature.length).toBe(23);
    expect(hemCreature.every((row) => row.length === 36)).toBe(true);
    expect(new Set(hemCreature.join(""))).toEqual(new Set([".", "G", "c"]));
    // It fills its picture: gold in its first stitch and its last, cream in its first row and its last.
    expect(hemCreature.some((row) => row[0] === "G")).toBe(true);
    expect(hemCreature.some((row) => row[35] === "G")).toBe(true);
    expect(hemCreature[0]).toContain("c");
    expect(hemCreature[22]).toContain("c");
  });

  it("gives the creature's front feet three claws each, a row of red between them, and its hind feet three tipped toes", () => {
    const column = (x: number) => hemCreature.map((row) => row[x]).join("");
    // The claws stand ahead of the feet, one stitch each, in every other row: the upper foot's, then the lower's.
    expect(column(7).slice(0, 5)).toBe("c.c.c");
    expect(column(7).slice(18)).toBe("c.c.c");
    for (const [tips, toes] of [[0, 1], [22, 21]]) {
      expect(hemCreature[tips].replace(/[^c]/g, "").length - 1).toBe(3);
      // Each tip is the end of a toe of gold, red between it and the next.
      [...hemCreature[tips]].forEach((ch, x) => {
        if (ch !== "c" || x === 7) return;
        expect(hemCreature[toes][x]).toBe("G");
        expect(hemCreature[toes][x + 1] ?? ".").toBe(".");
        expect(hemCreature[toes][x - 1]).toBe(".");
      });
    }
  });

  it("gives the creature a face - two eyes and a mouth between them, nearer its body - and no third yarn in a round but for them and its claws", () => {
    // Between its feet: rows 6 to 18 of its 23.
    const cream = hemCreature.flatMap((row, r) => [...row].flatMap((ch, x) => (ch === "c" && r > 4 && r < 18 ? [[x, r]] : [])));
    expect(cream).toEqual([[7, 9], [9, 10], [9, 11], [9, 12], [7, 13]]);
    // Every cream stitch of its face has gold all round it.
    for (const [x, r] of cream) for (const [dx, dy] of [[1, 0], [-1, 0]]) expect(hemCreature[r + dy][x + dx]).toBe("G");
  });

  it("lays the hem band 35 rows deep: the creatures on its red, and under them the tunic's two gold lines", () => {
    expect(hemBand.length).toBe(35);
    const first = hemBand.findIndex((row) => row.creature !== undefined);
    expect(hemBand.slice(0, first).map((row) => row.ground).join("")).toBe("..");
    expect(hemBand.slice(first, first + hemCreature.length).map((row) => `${row.ground}${row.creature}`)).toEqual(hemCreature.map((_row, r) => `.${r}`));
    // Four rounds of gold, two of red, two of gold, and a round of red before the rib.
    expect(hemBand.slice(first + hemCreature.length).map((row) => row.ground).join("")).toBe(".GGGG..GG.");
    expect(hemBand.slice(first + hemCreature.length).every((row) => row.creature === undefined)).toBe(true);
  });

  it("goes round the waist a stitch ahead of the front's middle, whatever the count: no creature over the round's beginning but at the back of its upper front foot", () => {
    // Where each round steps up onto the next, so it runs down the foot's back and does not leave its last stitch on its own.
    expect(footsBack).toBe(19);
    const w = hemCreature[0].length;
    const first = hemBand.findIndex((row) => row.creature !== undefined);
    // A body's count is a multiple of four (see countsOf): every one from 120 to 800, more than every size spans from 1.6 to 4.6 stitches to the centimetre.
    for (let n = 120; n <= 800; n += 4) {
      const starts = creaturesIn(hemCreature.map((_line, t) => hemCodes(hemRow(first + t, n, n / 2))));
      expect(starts.length, `${n}`).toBe(Math.floor(n / (w + hemGap)));
      // One under the middle of the front, a stitch ahead of it: towards its head.
      expect(starts, `${n}`).toContain(n / 2 - w / 2 - 1);
      // One over the beginning of the round where they are an even number, and none where they are odd.
      const over = starts.filter((s) => s + w > n);
      expect(over.length, `${n}`).toBe(starts.length % 2 === 0 ? 1 : 0);
      for (const s of over) expect(n - s, `${n}`).toBe(footsBack);
    }
  });

  it("draws the sleeves' feline 36 stitches by 44 rows, red and cream on the ground, lying with its head to the left", () => {
    expect(sleeveFeline.length).toBe(44);
    expect(sleeveFeline.every((row) => row.length === 36)).toBe(true);
    expect(new Set(sleeveFeline.join(""))).toEqual(new Set(["o", ".", "c"]));
    // It fills its picture: red in its first stitch and its last, its first row and its last.
    const column = (x: number) => sleeveFeline.map((row) => row[x]).join("");
    expect(column(0)).toContain(".");
    expect(column(35)).toContain(".");
    expect(sleeveFeline[0]).toContain(".");
    expect(sleeveFeline[43]).toContain(".");
    // Its head is at the left: its ears' whites in its second stitch, two rows each, and nothing but its head and the lobes beside it in its first nine.
    expect([...column(1)].flatMap((ch, r) => (ch === "c" ? [r] : []))).toEqual([16, 17, 23, 24]);
    for (let x = 0; x < 9; x++) expect(column(x).slice(0, 7) + column(x).slice(31), `stitch ${x}`).toBe("o".repeat(20));
    // Its body runs the length of it, from the chin to the foot: its four middle rows whole.
    for (const r of [16, 17, 18, 19]) expect(sleeveFeline[r].slice(9, 36), `row ${r}`).toBe(".".repeat(27));
  });

  it("gives the sleeves' feline three claws to a hand, a row of red between them, and two stripes to a foot", () => {
    const column = (x: number) => sleeveFeline.map((row) => row[x]).join("");
    // The hands' tops are its eleventh stitch: a claw in every other row of each hand.
    expect([...column(10)].flatMap((ch, r) => (ch === "c" ? [r] : []))).toEqual([8, 10, 12, 24, 26, 28]);
    for (const r of [9, 11, 25, 27]) expect(sleeveFeline[r][10], `row ${r}`).toBe(".");
    // A foot's stripes run with the sleeve, one stitch of cream each and a stitch of red between: stitches 22 and 24, counted from 1.
    for (const [from, to] of [[4, 8], [29, 33]]) {
      for (let r = from; r < to; r++) expect(sleeveFeline[r].slice(20, 25), `row ${r}`).toBe(".c.c.");
    }
  });

  it("gives the sleeves' feline a face of the ground's colour: two eyes, a nose between them, and a mouth of teeth", () => {
    // The face is stitches 4 to 9, rows 16 to 24, counted from 1 - nine rows by six stitches of ground, but for these.
    const face = sleeveFeline.slice(15, 24).map((row) => row.slice(3, 9));
    expect(face).toEqual([
      "oooooo",
      "ocoooo", // an eye, two rows
      "ococco", // and the mouth's end: a tooth, and its lip
      "ooooco",
      "o.occo", // the nose, a tooth
      "ooooco",
      "ococco", // the other eye; a tooth
      "ocoooo",
      "oooooo",
    ]);
  });

  it("turns the hem's creature half round for the cuffs, and lays the cuff band 37 rows deep over the tunic's lines there", () => {
    expect(cuffCreature).toEqual(mirrored([...hemCreature].reverse()));
    expect(mirrored(mirrored(cuffCreature))).toEqual(cuffCreature);
    // It runs to the right, its tail's curl above it.
    expect(cuffCreature[0].slice(0, 7)).toBe(".GGGGG.");
    expect(cuffBand.length).toBe(37);
    const first = cuffBand.findIndex((row) => row.creature !== undefined);
    expect(cuffBand.slice(0, first).map((row) => row.ground).join("")).toBe("..");
    expect(cuffBand.slice(first, first + cuffCreature.length).map((row) => `${row.ground}${row.creature}`)).toEqual(cuffCreature.map((_row, r) => `.${r}`));
    // A round of red, four of gold, three of red, four of gold; the red rib is next.
    expect(cuffBand.slice(first + cuffCreature.length).map((row) => row.ground).join("")).toBe(".GGGG...GGGG");
  });

  it("goes round a cuff in whole repeats of the creature and the red between it and the next, near a quarter more than the cuff", () => {
    for (const size of measured) {
      const cuff = countsOf(size.finished).cuff;
      const band = cuffBandOf(cuff);
      expect(band.count % band.repeats).toBe(0);
      expect(band.count / band.repeats - cuffCreature[0].length).toBeGreaterThanOrEqual(hemGap);
      // Two of them are 76 stitches at least, which on the smallest cuffs is half as much again.
      expect(Math.abs(band.count - cuff * 1.25)).toBeLessThan(size.toFitChestCm < 76 ? 14 : 10);
      // And leaves each of the sleeve's two felines room in its half of the round.
      expect(band.count / 2 - sleeveFeline[0].length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe.each([raglan, yoke].map((design) => [design.id, design] as const))("%s", (_, design) => {
  describe.each(measured.map((size) => [size.id, size] as const))("size %s", (__, size) => {
    const knitted = (design.sizes.find((s) => s.id === size.id) as unknown as { knitted: () => Knitted }).knitted();
    const { counts: c, placed } = knitted;

    it("comes out at the measurements it is graded to, within a centimetre", () => {
      const cm = (stitches: number) => stitches / gauge.stitches;
      expect(Math.abs(cm(c.body) - size.finished.chestCm)).toBeLessThan(1);
      expect(Math.abs(cm(c.upperArm) - size.finished.upperArmCm)).toBeLessThan(1);
      expect(Math.abs(cm(c.cuff) - size.finished.cuffCm)).toBeLessThan(1);
      // A raglan shares its neck out to its four panels, so its neck may be a stitch or two off.
      expect(Math.abs(cm(knitted.checks.neck) - size.finished.neckCm)).toBeLessThan(2);
    });

    it("draws the felines as wide as most of the front, a margin either side", () => {
      expect(placed.width).toBeLessThanOrEqual(c.half - 4);
      expect(placed.width).toBeGreaterThan(0.54 * c.half);
    });

    it("sets each feline midway between the neck's trim and the waist's, a row either way", () => {
      expect(Math.abs(placed.above - placed.below)).toBeLessThanOrEqual(1);
      expect(placed.above).toBeGreaterThanOrEqual(2);
    });

    it("raises the back of the neck with short rows in the red of the band's first rounds, which they run on into", () => {
      const built = buildSweater(design, size.id);
      const yokeRounds = built.rounds.flatMap((round, i) => (built.roundPieces[i] === "yoke" ? [{ round, kind: built.roundKinds[i] }] : []));
      // The yoke's only rows that are not rounds: three pairs of short rows and the row that knits on to the end of the round.
      const rows = yokeRounds.filter(({ kind }) => kind !== "round");
      expect(rows.length).toBe(7);
      const slots = (round: number[]) => new Set(round.map((id) => built.stitches[id].slot));
      for (const { round } of rows) expect(slots(round)).toEqual(new Set(["B"]));
      // Above them the rib, and under them the band's first three rounds, in the same red; then the band's gold.
      const last = yokeRounds.lastIndexOf(rows[rows.length - 1]);
      const first = yokeRounds.indexOf(rows[0]);
      expect(slots(yokeRounds[first - 1].round)).toEqual(new Set(["B"]));
      expect(knitted.trim.from).toBe(0);
      expect(knitted.trim.band.rows.slice(0, 4).map((row) => row.ground).join("")).toBe("...G");
      for (const { round } of yokeRounds.slice(last + 1, last + 4)) expect(slots(round)).toEqual(new Set(["B"]));
      expect(slots(yokeRounds[last + 4].round)).toEqual(new Set(["D"]));
    });

    it("runs a band of squared spirals round the neck as deep as the waist's, or half of it where there is no room, every spiral whole in every round of it", () => {
      const band = knitted.trim.band;
      // Two rows of spirals, but on a raglan for a child under nine: its panels have not the stitches for a frame as deep as two.
      const single = design.id === raglan.id && ["k1", "k2", "k3"].includes(size.id);
      expect(band).toBe(neckBands[single ? "single" : design.id === yoke.id ? "yoke" : "raglan"]);
      expect(band.rows.length).toBe(single ? 22 : hemBand.length);
      const built = buildSweater(design, size.id);
      const gold = built.rounds.filter((round, i) => built.roundPieces[i] === "yoke" && round.some((id) => built.stitches[id].slot === "D"));
      const goldRows = band.rows.filter((row) => row.ground === "G" || row.spirals);
      expect(gold.length).toBe(goldRows.length);
      // Every spiral whole: found by its top row, and its stitches followed down the knitting - each to the stitch worked into it - reading the spiral's rows all the way to its foot, so no increase comes in it.
      const slotOf: Record<string, string> = { ".": "B", G: "D" };
      const below = new Map<number, number>();
      for (const stitch of built.stitches) if (stitch.type !== "m1" && kinds[stitch.type].takes === 1 && stitch.links.length) below.set(stitch.links[0], stitch.id);
      const tiers = new Map<number, number>();
      goldRows.forEach((line, k) => {
        if (!line.spirals || line.spirals.row > 0) return;
        const spiral = band.spirals[line.spirals.tier];
        const w = spiral[0].length;
        const round = gold[k];
        const n = round.length;
        let whole = 0;
        for (let at = 0; at < n; at++) {
          let ids = Array.from({ length: w }, (_, x) => round[(at + x) % n]);
          const read = (ids: number[]) => ids.map((id) => built.stitches[id]?.slot ?? "").join("");
          const drawn = (r: number) => [...spiral[r]].map((ch) => slotOf[ch]).join("");
          const mirrored = read(ids) !== drawn(0);
          const as = (r: number) => (mirrored ? [...drawn(r)].reverse().join("") : drawn(r));
          if (read(ids) !== as(0)) continue;
          let ok = true;
          for (let r = 1; r < spiral.length && ok; r++) {
            ids = ids.map((id) => below.get(id) ?? -1);
            ok = read(ids) === as(r);
          }
          if (ok) whole++;
        }
        tiers.set(line.spirals.tier, whole);
        // A round yoke's rows of spirals each go round a whole, even number of them and their gaps, every one whole.
        if (design.id === yoke.id) {
          expect(n % (w + band.gap)).toBe(0);
          expect((n / (w + band.gap)) % 2).toBe(0);
          expect(whole).toBe(n / (w + band.gap));
        }
      });
      for (const whole of tiers.values()) expect(whole).toBeGreaterThanOrEqual(4);
      // A round yoke's spirals go round in rays: as many in every row.
      if (design.id === yoke.id) expect(new Set(tiers.values()).size).toBe(1);
      // A raglan's band is a square frame seen from above: through its spirals each line grows a stitch either side every round, at forty-five degrees.
      if (design.id === raglan.id) {
        gold.forEach((round, k) => {
          const [was, now] = [goldRows[k - 1]?.spirals, goldRows[k].spirals];
          if (was && now && was.tier === now.tier) expect(round.length - gold[k - 1].length).toBe(8);
          // Each line is two stitches climbing its marker, the KBF's new stitch before it and the KFB after, with nothing between: both the corner's diagonal, alike.
          if (!now || !was) return;
          const types = round.map((id) => built.stitches[id].type);
          const lines = types.flatMap((type, j) => (type === "m1" && types[j - 1] === "kbf" && types[j + 1] === "kfb" ? [j] : []));
          expect(lines.length, `row ${k}`).toBe(4);
          for (const j of lines) expect(built.stitches[round[j]].slot, `row ${k}`).toBe(built.stitches[round[j + 1]].slot);
        });
      }
    });

    it("lays two of the small felines across each sleeve just above its cuff band, one following the other round it, the left sleeve's the right one's in a mirror, the sleeve tapering through them", () => {
      const built = buildSweater(design, size.id);
      const { from, count, to, apart } = knitted.sleeveFelines;
      expect(apart).toBeGreaterThanOrEqual(1);
      // They end at the band's count - or, on the narrowest band, a decrease short of it: there the last would leave them no room beside the underarm, and waits for the plain rounds after them.
      expect(to - knitted.cuffBand.count === 0 || (to - knitted.cuffBand.count === 2 && to / 2 - apart - sleeveFeline[0].length === 2)).toBe(true);
      const slotOf: Record<string, string> = { o: "A", ".": "B", c: "C" };
      const w = sleeveFeline[0].length;
      const taper = c.sleeveRounds - 1 - cuffBand.length - 1;
      const roundsOf = (piece: string) => built.rounds.filter((_, i) => built.roundPieces[i] === piece);
      for (const piece of ["sleeve-left", "sleeve-right"]) {
        const rounds = roundsOf(piece);
        // The pick-up round, then the taper's rounds.
        const at = (r: number) => rounds[1 + from + r].map((id) => built.stitches[id]);
        expect(at(0).length, piece).toBe(count);
        expect(at(sleeveFeline.length - 1).length, piece).toBe(to);
        sleeveFeline.forEach((line, r) => {
          // The right sleeve's round as it is knitted; the left sleeve's read backwards, which is the right one's: its mirror image.
          const round = at(r).map((stitch) => stitch.slot);
          if (piece === "sleeve-left") round.reverse();
          const n = round.length;
          /*
           * Two of the one as drawn, the same way round: the first after the
           * middle of the round, the top of the arm, its head towards it -
           * on the front of the right arm, as on the tunic's - and the second
           * before the middle, its tail towards it and its head to the underarm.
           */
          const drawn = [...line].map((ch) => slotOf[ch]).join("");
          expect(round.slice(n / 2 + apart, n / 2 + apart + w).join(""), `${piece} row ${r}`).toBe(drawn);
          expect(round.slice(n / 2 - apart - w, n / 2 - apart).join(""), `${piece} row ${r}, the one following`).toBe(drawn);
          // Nothing but the ground round them, and the round's decreases - if it has them - beside the underarm, in the ground: a k2tog after its first stitch and an ssk before its last, on both sleeves.
          const rest = [...round.slice(0, n / 2 - apart - w), ...round.slice(n / 2 - apart, n / 2 + apart), ...round.slice(n / 2 + apart + w)];
          expect(new Set(rest), `${piece} row ${r}`).toEqual(new Set(["A"]));
          const taken = at(r).flatMap((stitch, j) => (stitch.type === "k2tog" || stitch.type === "ssk" ? [`${stitch.type} ${j}`] : []));
          if (taken.length) expect(taken, `${piece} row ${r}`).toEqual(["k2tog 1", `ssk ${n - 2}`]);
          expect(n === (r ? at(r - 1).length : n) || taken.length === 2, `${piece} row ${r}`).toBe(true);
        });
        // The sleeve never widens on its way down, and comes to its band's count by the band.
        const counts = rounds.slice(1, 1 + taper).map((round) => round.length);
        counts.forEach((n, i) => expect(n, `${piece} round ${i}`).toBeLessThanOrEqual(counts[i - 1] ?? c.upperArm));
        expect(counts[counts.length - 1]).toBe(knitted.cuffBand.count);
        // Three plain rounds of the ground between the felines and the band - one of them the last decrease, where the felines left it no room.
        const band = rounds.findIndex((round) => round.some((id) => built.stitches[id].slot === "D"));
        expect(band - 2 - (1 + from + sleeveFeline.length)).toBe(3);
        for (const round of rounds.slice(1 + from + sleeveFeline.length, 1 + taper)) expect(new Set(round.map((id) => built.stitches[id].slot))).toEqual(new Set(["A"]));
      }
      // The two sleeves are shaped alike, stitch for stitch, and coloured each as the other in a mirror: the felines go round them opposite ways, as the bands' creatures do.
      const [right, left] = [roundsOf("sleeve-right"), roundsOf("sleeve-left")].map((rounds) => rounds.slice(1, 1 + taper).map((round) => round.map((id) => built.stitches[id])));
      expect(left.map((round) => round.map((stitch) => stitch.type))).toEqual(right.map((round) => round.map((stitch) => stitch.type)));
      expect(left.map((round) => round.map((stitch) => stitch.slot))).toEqual(right.map((round) => round.map((stitch) => stitch.slot).reverse()));
      // And each sleeve has a chart of its own for them.
      const charts = knitted.charts.map((chart) => chart.name);
      expect(charts.filter((name) => name === "Right sleeve").length).toBe(1);
      expect(charts.filter((name) => name === "Left sleeve").length).toBe(1);
    });

    it("runs the band's creatures round the two cuffs opposite ways, over the tunic's lines, the left cuff the right one's mirror image", () => {
      const built = buildSweater(design, size.id);
      const taper = c.sleeveRounds - 1 - cuffBand.length - 1;
      const bandOf = (piece: string) =>
        built.rounds
          .filter((_, i) => built.roundPieces[i] === piece)
          .slice(1 + taper, 1 + taper + cuffBand.length)
          .map((round) => round.map((id) => built.stitches[id].slot));
      const [right, left] = [bandOf("sleeve-right"), bandOf("sleeve-left")];
      const { count, repeats } = knitted.cuffBand;
      const slotOf: Record<string, string> = { ".": "B", G: "D", c: "C" };
      const w = cuffCreature[0].length;
      const gap = count / repeats - w;
      expect(right.every((round) => round.length === count)).toBe(true);
      expect(left).toEqual(right.map((round) => [...round].reverse()));
      cuffBand.forEach((line, r) => {
        if (line.creature === undefined) {
          expect(new Set(right[r]), `row ${r}`).toEqual(new Set([slotOf[line.ground]]));
          return;
        }
        // On the right sleeve as on the tunic's: each creature whole, running to the right, the band's red shared either side of it.
        const drawn = [...cuffCreature[line.creature]].map((ch) => slotOf[ch]).join("");
        const repeat = "B".repeat(Math.floor(gap / 2)) + drawn + "B".repeat(Math.ceil(gap / 2));
        expect(right[r].join(""), `row ${r}`).toBe(repeat.repeat(repeats));
      });
      // Then a round of red gathers the band in to the cuff, and the rib is red.
      const after = built.rounds.filter((_, i) => built.roundPieces[i] === "sleeve-right").slice(1 + taper + cuffBand.length);
      expect(new Set(after.flat().map((id) => built.stitches[id].slot))).toEqual(new Set(["B"]));
    });

    it("runs the hem's creatures round the waist nose to tail, every one whole, one under the middle of the front a stitch ahead of it, over the two gold lines", () => {
      if (!placed.band) return;
      const built = buildSweater(design, size.id);
      const body = built.rounds.filter((_round, i) => built.roundPieces[i] === "body");
      const n = 2 * c.half + 2 * c.underarm;
      // The band is the body's last rounds before its rib.
      const band = body.slice(c.bodyRounds - hemBand.length, c.bodyRounds).map((round) => round.map((id) => built.stitches[id].slot));
      expect(band.every((round) => round.length === n)).toBe(true);
      const slotOf: Record<string, string> = { ".": "B", G: "D", c: "C" };
      const first = hemBand.findIndex((row) => row.creature !== undefined);
      const w = hemCreature[0].length;
      const drawn = hemCreature.map((row) => [...row].map((ch) => slotOf[ch]).join(""));
      const at = (r: number, x: number) => Array.from({ length: w }, (_v, k) => band[first + r][(x + k) % n]).join("");
      // Where a creature begins: where all its rows are read, one above the other.
      const starts = Array.from({ length: n }, (_v, x) => x).filter((x) => drawn.every((row, r) => at(r, x) === row));
      expect(starts.length).toBe(Math.floor(n / (w + hemGap)));
      // A stitch ahead of the middle of the front, towards its head: so that where one is over the beginning of the round,
      // at the middle of the back, the round begins at the back of its upper front foot.
      expect(starts).toContain(n / 2 - w / 2 - 1);
      for (const x of starts.filter((x) => x + w > n)) expect(n - x, `the creature at ${x}`).toBe(footsBack);
      starts.forEach((x, k) => expect((starts[(k + 1) % starts.length] - x + n) % n, `after the creature at ${x}`).toBeGreaterThanOrEqual(w + hemGap));
      // Nothing else in their rounds but the band's red: as many stitches of gold and of cream as the creatures have.
      const count = (rows: string[], slot: string) => rows.join("").split(slot).length - 1;
      for (const slot of ["D", "C"]) expect(count(band.slice(first, first + drawn.length).map((round) => round.join("")), slot)).toBe(starts.length * count(drawn, slot));
      // And every other round of the band is its ground's, all the way round.
      hemBand.forEach((row, r) => {
        if (row.creature === undefined) expect(new Set(band[r]), `row ${r}`).toEqual(new Set([slotOf[row.ground]]));
      });
    });

    it("puts the tunic's left feline on the front and its right on the back, upright, centred", () => {
      const built = buildSweater(design, size.id);
      const body = built.rounds.filter((_round, i) => built.roundPieces[i] === "body");
      // The body's rounds from the divide: its first is the felines' row after those in the yoke.
      const front = drawFeline(felineOn.front, placed.width, gauge).grid;
      const back = drawFeline(felineOn.back, placed.width, gauge).grid;
      const n = 2 * c.half + 2 * c.underarm;
      // The feline's row r is the body's round r - inYoke: its last row `below` rounds above the band (or the rib's gap).
      const first = Math.max(0, placed.inYoke);
      const lastRound = c.bodyRounds - (placed.band ? hemBand.length : 6) - placed.below - 1;
      expect(lastRound - (placed.height - 1)).toBe(-placed.inYoke);
      const slotOf = ["A", "B", "C"];
      const w = placed.width;
      const left = Math.floor((c.half - w) / 2);
      const slotsOf = (round: number) => body[round].map((id) => built.stitches[id].slot);
      for (const r of [first, Math.floor((first + placed.height) / 2), placed.height - 1]) {
        const slots = slotsOf(r - placed.inYoke);
        expect(slots.length).toBe(n);
        // The front, between the two underarms.
        const frontAt = c.half / 2 + c.underarm + left;
        expect(slots.slice(frontAt, frontAt + w), `front, row ${r}`).toEqual(front[r].map((v) => slotOf[v]));
        // The back, its left half seen from outside ending the round, and its right half beginning the next: the helix's last stitch of a round sits level with the first of the next.
        const next = slotsOf(r - placed.inYoke + 1);
        const backAt = n - c.half / 2 + left;
        const backRow = Array.from({ length: w }, (_x, x) => (x < w / 2 ? slots : next)[(backAt + x) % n]);
        expect(backRow, `back, row ${r}`).toEqual(back[r].map((v) => slotOf[v]));
      }
      // So the back's right half runs a round past its left, into the ground below it.
      const below = slotsOf(lastRound + 1);
      expect(below.slice(0, w / 2), "the back's right half, its last row").toEqual(back[placed.height - 1].slice(w / 2).map((v) => slotOf[v]));
      expect(new Set(below.slice(n - w / 2)), "under the back's left half").toEqual(new Set(["A"]));
    });
  });
});

describe("the two constructions", () => {
  it("raises each feline into its yoke, a raglan's and a round one's", () => {
    for (const size of measured) {
      const r = knit(size.finished, "raglan", "t-");
      const y = knit(size.finished, "yoke", "t-");
      expect(r.placed.inYoke).toBeGreaterThan(0);
      expect(y.placed.inYoke).toBeGreaterThan(0);
    }
  }, 60000);
});

describe("a tension of fewer stitches", () => {
  it("rules out the sizes too small to go round the bands' creatures at it, and no other", () => {
    const made = (stitchesPer10cm: number, roundsPer10cm: number) =>
      yoke.sizes
        .filter(({ finished }) => {
          try {
            return !!yoke.fitting!.plan({ finished, tension: { stitchesPer10cm, roundsPer10cm } });
          } catch {
            return false;
          }
        })
        .map(({ id }) => id);
    const every = measured.map(({ id }) => id);
    expect(made(32, 38)).toEqual(every);
    expect(made(28, 34)).toEqual(every.slice(every.indexOf("k4")));
    expect(made(24, 30)).toEqual(every.slice(every.indexOf("m")));
  }, 60000);
});
