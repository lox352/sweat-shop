import { describe, expect, it } from "vitest";
import { bottomUp } from "./bottom-up";
import { buildSweater } from "./engine";
import { newBeginning, raglanLine, testBandedSweater, testSweater, testSweaterWithMarkers, testSweaterWithShortRows } from "./test-sweater";
import { sweaterById } from "../designs";
import { isFabric } from "../../pattern/Stitch";
import type { SweaterStitches } from "../../pattern/knitted";
import { kinds } from "../../pattern/kinds";
import { beginning } from "../../pattern/rounds";
import { layOutUp } from "../../reading/layout";
import { markerRoutes } from "../../reading/marker-routes";
import { chartViews } from "../../reading/views";

/**
 * The knitting worked on a needle, a loop at a time, and what does not go as
 * it says. Each stitch takes the next loops off the needle, in order, and
 * puts its own on the end, unless it is bound off; a hold slips the next
 * loop onto its holder, and taking the holder up puts its loops back on the
 * front of the needle; a turn turns the work, and the loop just worked is
 * slipped back across, the double stitch; a graft takes a loop off each of
 * two holders. Every loop is worked or grafted by the end.
 */
const faults = ({ stitches }: SweaterStitches): string[] => {
  const found: string[] = [];
  const holders = new Map<string, number[]>();
  let needle: number[] = [];
  for (const stitch of stitches.slice(1)) {
    const kind = kinds[stitch.type];
    const fault = (what: string) => found.push(`${stitch.id} ${stitch.type}: ${what}`);
    if (stitch.type === "hold") {
      const next = needle.shift();
      if (next !== stitch.links[0]) fault(`holds ${stitch.links[0]}, but ${next} is next`);
      holders.set(stitch.holder!, [...(holders.get(stitch.holder!) ?? []), next!]);
    } else if (stitch.type === "resume") {
      needle = [...(holders.get(stitch.holder!) ?? []), ...needle];
      holders.set(stitch.holder!, []);
    } else if (stitch.type === "turn") {
      needle.reverse();
      needle.push(needle.shift()!);
    } else if (stitch.type === "graft") {
      for (const id of stitch.links) {
        const holder = [...holders].find(([, held]) => held.includes(id));
        if (!holder) fault(`grafts ${id}, which is not held`);
        else holders.set(holder[0], holder[1].filter((one) => one !== id));
      }
    } else if (kind.family !== "step") {
      if (kind.family === "castOn" && stitch.links.length === 0 && needle.length > 0 && stitches[stitch.id - 1].type !== "castOn") {
        fault(`begins a piece with ${needle.length} loops still on the needle`);
      }
      for (const below of stitch.links.slice(0, kind.takes)) {
        const next = needle.shift();
        if (next !== below) fault(`works ${below}, but ${next} is next`);
      }
      if (stitch.type === "sl1po") needle.pop();
      if (!kind.finishes) needle.push(stitch.id);
    }
    if (found.length > 5) break;
  }
  if (needle.length > 0) found.push(`${needle.length} loops left on the needle`);
  for (const [holder, held] of holders) if (held.length > 0) found.push(`${held.length} loops left on ${holder}`);
  return found;
};

const count = (built: SweaterStitches, round: number) => {
  const counts: Record<string, number> = {};
  for (const id of built.rounds[round]) counts[built.stitches[id].type] = (counts[built.stitches[id].type] ?? 0) + 1;
  return counts;
};

const fabricOf = (built: SweaterStitches) => built.stitches.filter(isFabric);

describe("a sweater turned over, to knit from the bottom up", () => {
  const td = buildSweater(testSweater, "one");
  const bu = bottomUp(td);

  it("knits each sleeve from its cuff, then the body from its hem, and joins them into the yoke, which ends at the neck", () => {
    expect(bu.bottomUp).toBe(true);
    expect([...new Set(bu.roundPieces)]).toEqual(["sleeve-left", "sleeve-right", "body", "yoke"]);
    expect(bu.rounds.map((round) => round.length)).toEqual([
      10, 10, 12, 12, // the left sleeve, cast on at the cuff and increased to its top
      10, 10, 12, 12, // and the right
      40, 40, 40, 40, 40, // the body, from its hem
      48, 48, 24, // the joining round, the band, and a round decreasing to the neck
      24, 24, 24, // the rib, and the bind-off
    ]);
    expect(bu.roundLabels[0]).toBe("Left sleeve · cast on");
    expect(bu.roundLabels[2]).toBe("Left sleeve · shaping round");
    expect(bu.roundLabels[8]).toBe("Body · cast on");
    expect(bu.roundLabels.slice(13, 16)).toEqual(["Yoke · Band, row 1, joining round", "Band, row 2", "Yoke · shaping round"]);
    expect(bu.roundLabels[bu.roundLabels.length - 1]).toBe("Neck · bind off");
  });

  it("works every loop on the needle in turn, from the first cast-on to the last graft, as the top down does", () => {
    for (const pattern of [testSweater, testBandedSweater, testSweaterWithShortRows(), testSweaterWithMarkers()]) {
      const built = buildSweater(pattern, "one");
      expect(faults(built), `${pattern.id} from the top down`).toEqual([]);
      expect(faults(bottomUp(built)), `${pattern.id} from the bottom up`).toEqual([]);
    }
  });

  it("decreases where the top down increases, and increases where it decreases", () => {
    // From the top down, the yoke increases from 24 to 48, a make-one after each stitch; from the bottom up, an ssk takes each in - and the last, at the end of the round, with the one before it, by a centred double decrease.
    expect(count(td, 3)).toEqual({ k1: 24, m1: 24 });
    expect(count(bu, 15)).toEqual({ k1: 1, ssk: 22, s2kp: 1 });
    // The sleeves decrease from the top down, a k2tog and an ssk; from the bottom up, an M1R and an M1L make them again.
    expect(count(bu, 2)).toEqual({ k1: 10, m1: 1, m1r: 1 });
  });

  it("is every stitch of the top down's fabric, once, in its colour", () => {
    const ours = fabricOf(bu);
    const theirs = fabricOf(td);
    const twins = [...bu.twins!.fabric];
    expect(twins).toHaveLength(ours.length);
    expect(new Set(twins).size).toBe(twins.length);
    twins.forEach((twin, k) => expect(theirs[twin].slot, `stitch ${ours[k].id}`).toBe(ours[k].slot));
    // The few the top down makes and this one never does: each beside one standing half way over it.
    expect(theirs.length - ours.length).toBeGreaterThan(0);
    for (const [ours_, theirs_] of bu.twins!.over) {
      expect(ours_).toBeLessThan(ours.length);
      expect(twins).not.toContain(theirs_);
    }
  });

  it("puts each underarm on hold, the body's and the sleeve's, and grafts them together stitch for stitch", () => {
    expect(bu.holds.map((held) => [held.holder, held.stitches.length])).toEqual([
      ["sleeve-left-underarm", 4],
      ["sleeve-left", 8],
      ["sleeve-right-underarm", 4],
      ["sleeve-right", 8],
      ["body-left-underarm", 4],
      ["body-right-underarm", 4],
    ]);
    const grafts = bu.stitches.filter((stitch) => stitch.type === "graft");
    expect(grafts).toHaveLength(8);
    for (const graft of grafts) {
      const [body, sleeve] = graft.links;
      expect(bu.stitches[body].piece).toBe("body");
      expect(bu.stitches[sleeve].piece).toBe(graft.piece);
    }
    // Both holders' stitches are taken up at the first graft.
    const underarms = bu.holds.filter((held) => held.holder.endsWith("underarm"));
    for (const held of underarms) expect(bu.stitches[held.resumedAt!].type).toBe("graft");
    // The tops of the sleeves are knitted across in the joining round.
    for (const held of bu.holds.filter((one) => !one.holder.endsWith("underarm"))) {
      expect(bu.stitches[held.resumedAt!].type).toBe("resume");
      expect(bu.roundPieces[bu.rounds.findIndex((round) => round[0] > held.resumedAt!) - 1]).toBe("yoke");
    }
  });

  it("places each marker where the top down takes it off, and takes it off where that placed it", () => {
    const built = bottomUp(buildSweater(testSweaterWithMarkers(), "one"));
    const [route] = markerRoutes(built);
    expect(route.marker).toBe(raglanLine);
    // From the top down, placed a quarter of the way round the band's first round, after 12 of its 48; from the bottom up, the band's rounds go the other way round.
    const joining = built.roundLabels.findIndex((label) => label.endsWith("joining round"));
    expect(built.rounds[joining].indexOf(route.rounds[0].before)).toBe(35);
    expect(built.stitches[route.off!].removed).toBe(true);
    expect(route.rounds.map((one) => built.roundLabels[built.rounds.findIndex((round) => round.includes(one.start))])).toEqual([
      "Yoke · Band, row 1, joining round",
      "Band, row 2",
    ]);
  });

  it("knits on to where the yoke's rounds begin, before it joins the body to the sleeves", () => {
    const built = bottomUp(buildSweater(testSweaterWithMarkers(), "one"));
    const placed = built.stitches.find((stitch) => stitch.type === "marker" && stitch.begins)!;
    expect(placed.marker).toBe(newBeginning);
    const walk = built.roundLabels.indexOf("Body · to the new beginning of the round");
    expect(built.roundPieces[walk]).toBe("body");
    // Placed in the round before, after the stitches the walk knits.
    expect(built.rounds[walk - 1].indexOf(placed.id - 1)).toBe(built.rounds[walk].length - 1);
    // And the beginning the body's rounds began at taken off as it sets out.
    const off = built.stitches[built.rounds[walk][0] - 1];
    expect(off).toMatchObject({ type: "marker", marker: beginning, removed: true });
    expect(built.roundLabels[walk + 2]).toBe("Yoke · Band, row 1, joining round");
  });

  it("lays out as a chart of the yoke over the pieces, and divides into the pieces' views", () => {
    const layout = layOutUp(bu.stitches, bu.knitting.rounds, bu.knitting.roundKinds, bu.knitting.roundPieces);
    expect(layout.cells.size).toBe(fabricOf(bu).length);
    expect(chartViews(bu).length).toBeGreaterThan(4);
  });
});

describe("a bead on a sweater turned over", () => {
  // A few of the Paul Klee's stitches are not there from the bottom up.
  const td = buildSweater(sweaterById("paul-klee")!, sweaterById("paul-klee")!.sizes[0].id);
  const fabric = td.stitches.filter(isFabric);
  const twins = bottomUp(td).twins!.fabric;
  const beaded = (id: number) => ({ ...td, stitches: td.stitches.map((stitch) => (stitch.id === id ? { ...stitch, bead: "8-0-white" as const } : stitch)) });

  it("goes with its stitch, and is refused on one that is not there", () => {
    const has = new Set(twins);
    const plain = fabric.findIndex((stitch, k) => stitch.type === "k1" && has.has(k));
    const up = bottomUp(beaded(fabric[plain].id));
    expect(up.stitches.filter(isFabric).flatMap(({ bead }, k) => (bead ? [up.twins!.fabric[k]] : []))).toEqual([plain]);
    const lost = fabric.findIndex((stitch, k) => stitch.type === "k1" && !has.has(k));
    expect(lost).toBeGreaterThan(-1);
    expect(() => bottomUp(beaded(fabric[lost].id))).toThrow("no twin");
  });
});

describe("the site's sweaters, turned over", () => {
  // Raglan lines and a new beginning of the round; markers across short rows; a make-one at the very end of a round.
  for (const [id, size] of [
    ["paul-klee", "k1"],
    ["feline-raglan", "xs"],
    ["wool-week-strips-once-oldest", "m"],
  ]) {
    it(`${id}, ${size}: worked loop by loop, every stitch a stitch of the top down's, and charted`, () => {
      const td = buildSweater(sweaterById(id)!, size);
      const bu = bottomUp(td);
      expect(faults(bu)).toEqual([]);
      const twins = bu.twins!.fabric;
      expect(new Set(twins).size).toBe(fabricOf(bu).length);
      const layout = layOutUp(bu.stitches, bu.knitting.rounds, bu.knitting.roundKinds, bu.knitting.roundPieces);
      expect(layout.cells.size).toBe(fabricOf(bu).length);
      expect(chartViews(bu).length).toBeGreaterThan(4);
      // Each of its markers placed in a round and taken off a later one, or ending with its piece.
      for (const route of markerRoutes(bu)) expect(route.off ?? route.ends, route.marker).toBeGreaterThan(route.placed);

      // Each round named for its twin's row of its chart, counted from the chart's other end - whatever rounds are beside it: a chart can
      // be knitted in passes, a part of it at a time, its rows doubled. As far as a chart goes is the furthest row of it knitted.
      const heights = new Map<string, number>();
      for (const label of td.roundLabels) {
        const match = /^(.*), row (\d+)$/.exec(label);
        if (match) heights.set(match[1], Math.max(heights.get(match[1]) ?? 0, Number(match[2])));
      }
      const fabricIds = (built: SweaterStitches) => built.stitches.filter((stitch) => stitch.id > 0 && isFabric(stitch)).map((stitch) => stitch.id);
      const tdIds = fabricIds(td);
      const buPlace = new Map(fabricIds(bu).map((one, at) => [one, at]));
      const tdRound = new Map<number, number>();
      td.rounds.forEach((round, r) => round.forEach((one) => tdRound.set(one, r)));
      let charted = 0;
      bu.rounds.forEach((round, r) => {
        const ours = /^(?:Yoke · )?(.*), row (\d+)(?:, joining round)?$/.exec(bu.roundLabels[r]);
        if (!ours) return;
        const twin = tdIds[twins[buPlace.get(round.find((one) => buPlace.has(one))!)!]];
        const theirs = /^(.*), row (\d+)$/.exec(td.roundLabels[tdRound.get(twin)!]);
        expect(`${ours[1]}, row ${ours[2]}`, `round ${r + 1}`).toBe(`${theirs?.[1]}, row ${heights.get(ours[1])! + 1 - Number(theirs?.[2])}`);
        charted++;
      });
      expect(charted).toBeGreaterThan(0);

      // Every stitch knitted on the needles the knitter was last told to change to: from the bottom up, each cuff and the hem are cast on
      // for a rib on the smaller, after the last piece ended on the larger.
      let needles = bu.stitches[0].needles;
      const untold: string[] = [];
      for (const stitch of bu.stitches.slice(1)) {
        if (stitch.type === "needles") needles = stitch.needles;
        else if (isFabric(stitch) && stitch.needles !== undefined && stitch.needles !== needles) untold.push(`${stitch.id} ${stitch.piece} on ${stitch.needles}, told ${needles}`);
      }
      expect(untold.slice(0, 3)).toEqual([]);
    }, 240_000);
  }
});
