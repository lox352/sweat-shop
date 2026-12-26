import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { type EditionFile, decodeEdition } from "../library/editions/format";
import { before, isFabric, worksInto } from "../pattern/Stitch";
import { kinds } from "../pattern/kinds";
import type { SweaterStitches } from "../pattern/knitted";
import { loopsOnNeedles, segmentsOf } from "./segments";

const down = buildSweater(testSweater, "one");
const up = bottomUp(buildSweater(testSweater, "one"));

/** The held stitches of a holder, and the last step that put any of them on hold. */
const heldIn = (knitted: SweaterStitches, holder: string) => {
  const held = knitted.holds.find((one) => one.holder === holder)!;
  return { ...held, lastHeld: Math.max(...held.parts.map((part) => part.at)) };
};

describe("the loops on the needles", () => {
  const loops = loopsOnNeedles(down.stitches);

  it("are none before the cast-on, and none after the last stitch", () => {
    expect(loops[1]).toBe(0);
    expect(loops[down.stitches.length]).toBe(0);
  });

  it("are, at the start of a round worked a loop a stitch with nothing held or taken up in it, as many as the round has", () => {
    // Each stitch takes one loop and keeps the one it makes, lifting nothing over.
    const oneForOne = (id: number) => {
      const { takes, recipe } = kinds[down.stitches[id].type];
      return takes === 1 && recipe.includes("keep") && !recipe.includes("passOver");
    };
    const plain = down.rounds.filter((round) => {
      const [first, last] = [round[0], round[round.length - 1]];
      return round.every(oneForOne) && down.stitches.slice(first, last + 1).every((stitch) => stitch.type !== "hold" && stitch.type !== "resume");
    });
    expect(plain.length).toBeGreaterThanOrEqual(5);
    for (const round of plain) expect(loops[round[0]]).toBe(round.length);
  });

  it("are the held stitches, once a sleeve takes them up again, and none before it does", () => {
    for (const holder of ["sleeve-left", "sleeve-right"]) {
      const { resumedAt, stitches } = heldIn(down, holder);
      expect(loops[resumedAt!]).toBe(0);
      expect(loops[resumedAt! + 1]).toBe(stitches.length);
    }
  });
});

describe("a sweater knitted from the top down", () => {
  const { segments, segmentOf } = segmentsOf(down);

  it("falls into the yoke and body, knitted as one, then each sleeve, begun where it takes its held stitches up", () => {
    expect(segments.map((segment) => segment.pieces)).toEqual([["yoke", "body"], ["sleeve-left"], ["sleeve-right"]]);
    expect(segments.map((segment) => segment.first)).toEqual([0, heldIn(down, "sleeve-left").resumedAt, heldIn(down, "sleeve-right").resumedAt]);
    expect(segments.at(-1)!.last).toBe(down.stitches.length - 1);
    segments.forEach((segment, index) => {
      if (index > 0) expect(segment.first).toBe(segments[index - 1].last + 1);
      expect([...segmentOf.slice(segment.first, segment.last + 1)].every((one) => one === index)).toBe(true);
    });
  });

  it("knits the yoke and body with nothing to wait for", () => {
    expect(segments[0].waits).toEqual([]);
  });

  it("begins a sleeve once the dividing round has held its stitches, and picks up its underarm once that round has cast it on: nothing else of the body", () => {
    const dividing = down.rounds[down.roundPieces.indexOf("body")];
    for (const segment of segments.slice(1)) {
      const { resumedAt, lastHeld, edge } = heldIn(down, segment.pieces[0]);
      const [taking, ...pickingUp] = segment.waits;
      expect(taking).toEqual({ at: resumedAt, on: 0, through: lastHeld });
      expect(pickingUp.length).toBeGreaterThan(0);
      for (const wait of pickingUp) {
        expect(wait.on).toBe(0);
        expect(edge).toContain(wait.through);
        expect(down.stitches[wait.at]).toMatchObject({ type: "pickUp", from: wait.through });
      }
      expect(pickingUp.at(-1)!.through).toBe(Math.max(...edge!));
      for (const wait of segment.waits) {
        expect(wait.through).toBeGreaterThan(dividing[0]);
        expect(wait.through).toBeLessThan(dividing[dividing.length - 1]);
      }
    }
  });

  it("is read once a sweater, however it is passed", () => {
    expect(segmentsOf({ ...down })).toBe(segmentsOf(down));
  });
});

describe("a sweater knitted from the bottom up", () => {
  const { segments } = segmentsOf(up);

  it("falls into each sleeve, the body and yoke, knitted as one, then each underarm's graft", () => {
    expect(segments.map((segment) => segment.pieces)).toEqual([["sleeve-left"], ["sleeve-right"], ["body", "yoke"], ["sleeve-left"], ["sleeve-right"]]);
    expect(segments.slice(3).map((segment) => up.stitches[segment.first])).toMatchObject([
      { type: "graft", holder: "sleeve-left-underarm" },
      { type: "graft", holder: "sleeve-right-underarm" },
    ]);
  });

  it("knits each sleeve with nothing to wait for, and the body as far as the round that joins them: there, each sleeve's stitches must be on hold", () => {
    expect(segments[0].waits).toEqual([]);
    expect(segments[1].waits).toEqual([]);
    const [left, right] = [heldIn(up, "sleeve-left"), heldIn(up, "sleeve-right")];
    expect(segments[2].waits).toEqual([
      { at: left.resumedAt, on: 0, through: left.lastHeld },
      { at: right.resumedAt, on: 1, through: right.lastHeld },
    ]);
    // In the joining round, both of them.
    const joining = up.rounds[up.roundPieces.indexOf("yoke")];
    for (const wait of segments[2].waits) {
      expect(wait.at).toBeGreaterThan(joining[0]);
      expect(wait.at).toBeLessThan(joining[joining.length - 1]);
    }
  });

  it("grafts an underarm once the body's stitches are held, in the joining round, and the sleeve's, at its end", () => {
    for (const [index, side, sleeve] of [[3, "left", 0], [4, "right", 1]] as const) {
      const at = segments[index].first;
      expect(segments[index].waits).toEqual([
        { at, on: 2, through: heldIn(up, `body-${side}-underarm`).lastHeld },
        { at, on: sleeve, through: heldIn(up, `sleeve-${side}-underarm`).lastHeld },
      ]);
    }
  });
});

describe("every edition frozen", () => {
  const frozen = "public/editions";
  // Each sleeve, in either order, and the body: as today's designs are all made.
  const shapes = [
    ["yoke+body", "sleeve-left", "sleeve-right"],
    ["yoke+body", "sleeve-right", "sleeve-left"],
    ["sleeve-left", "sleeve-right", "body+yoke", "sleeve-left", "sleeve-right"],
    ["sleeve-right", "sleeve-left", "body+yoke", "sleeve-right", "sleeve-left"],
  ];

  it("falls into the body and each sleeve, each begun with the needles empty and knitted with its own yarn, waiting only for one knitted before it", () => {
    for (const name of readdirSync(frozen).filter((one) => one.endsWith(".json"))) {
      const knitted = decodeEdition(JSON.parse(readFileSync(`${frozen}/${name}`, "utf8")) as EditionFile);
      const { stitches } = knitted;
      const { segments, segmentOf } = segmentsOf(knitted);
      const loops = loopsOnNeedles(stitches);
      expect(shapes, name).toContainEqual(segments.map((segment) => segment.pieces.join("+")));
      expect(segments.length, name).toBe(knitted.bottomUp ? 5 : 3);

      const wrong: string[] = [];
      if (loops[stitches.length] !== 0) wrong.push(`${loops[stitches.length]} loops left on the needles`);
      // Held stitches, by id, with where they are taken up again; and the edges cast on in their place.
      const takenUp = new Map(knitted.holds.flatMap((held) => (held.resumedAt === undefined ? [] : held.stitches.map((id) => [id, held.resumedAt!] as const))));
      const edges = new Set(knitted.holds.flatMap((held) => held.edge ?? []));
      segments.forEach((segment, index) => {
        // The yarn runs on from stitch to stitch within a segment, and starts once at most: where it begins.
        let starts = 0;
        for (let id = segment.first; id <= segment.last; id++) {
          const stitch = stitches[id];
          // What it takes from another segment comes off a holder, taken up by then, or out of an edge cast on in held stitches' place: never off the needles, which held nothing as it began.
          for (const into of worksInto(stitch)) {
            if (into < id && segmentOf[into] !== index && !((takenUp.get(into) ?? Infinity) <= id)) wrong.push(`${id} works into ${into}, of segment ${segmentOf[into]}, off no holder`);
          }
          if (stitch.from !== undefined && segmentOf[stitch.from] !== index && !edges.has(stitch.from)) wrong.push(`${id} picks up out of ${stitch.from}, no holder's edge`);
          if (!isFabric(stitch)) continue;
          const yarn = before(stitch, kinds[stitch.type].takes);
          if (yarn === undefined || yarn >= id) starts++;
          else if (segmentOf[yarn] !== index) wrong.push(`the yarn of ${id} runs on from segment ${segmentOf[yarn]}`);
        }
        if (starts > 1) wrong.push(`segment ${index} starts its yarn ${starts} times`);
        for (const wait of segment.waits) {
          if (wait.on >= index || wait.through >= wait.at || segmentOf[wait.through] !== wait.on) wrong.push(`segment ${index} waits ${JSON.stringify(wait)}`);
        }
      });
      // And each can be begun as soon as a knitter could: from the bottom up a sleeve or the body at once, and from the top down a sleeve once the last of its stitches is on hold.
      const opens = segments.map((segment) => segment.waits.filter((wait) => wait.at === segment.first).map((wait) => wait.through));
      const lastHeld = (holder: string) => {
        const { parts, heldAt } = knitted.holds.find((held) => held.holder === holder)!;
        return Math.max(...(parts.length ? parts.map((part) => part.at) : [heldAt]));
      };
      expect(opens.slice(0, 3), name).toEqual(knitted.bottomUp ? [[], [], []] : [[], [lastHeld(segments[1].pieces[0])], [lastHeld(segments[2].pieces[0])]]);
      expect(wrong, name).toEqual([]);
    }
  }, 300000);
});
