import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { bottomUp } from "../compiler/engine/bottom-up";
import { buildSweater } from "../compiler/engine/engine";
import { testSweater } from "../compiler/engine/test-sweater";
import { decodeEdition, encodeEdition, hashable } from "../library/editions/format";
import { countedAt } from "../reading/counted";
import { upTo } from "../reading/places";
import { currentRun, runBead, runInstruction, upcomingRuns } from "../reading/progress";
import { BeadKey } from "../ui/chart/ChartHelp";
import BeadList from "../ui/components/BeadList";
import KnittingPanel from "../ui/components/KnittingPanel";
import { type BeadId, beadOf, beads, beadsIn } from "./beads";
import { isFabric, worksInto } from "./Stitch";

/** The test sweater, its last plain round of the body with a bead on its third stitch and on two side by side. */
const plain = buildSweater(testSweater, "one");
const round = plain.rounds[8];
const strung = new Map<number, BeadId>([[round[2], "4mm-gold"], [round[6], "8-0-white"], [round[7], "8-0-white"]]);
const beaded = { ...testSweater, lay: () => ({ slots: [], beads: strung }) };
const built = buildSweater(beaded, "one");

describe("a pattern with beads", () => {
  it("has them on the stitches the design says, and is otherwise the same knitting", () => {
    expect(built.stitches.filter((stitch) => stitch.bead).map((stitch) => [stitch.id, stitch.bead])).toEqual([...strung]);
    expect(built.stitches.map(({ bead, ...stitch }) => (void bead, stitch))).toEqual(plain.stitches);
  });

  it("won't have one on a stitch worked into nothing, which from the bottom up is no stitch", () => {
    const made = plain.stitches.find((stitch) => isFabric(stitch) && worksInto(stitch).length === 0)!;
    expect(() => buildSweater({ ...testSweater, lay: () => ({ slots: [], beads: new Map<number, BeadId>([[made.id, "4mm-gold"]]) }) }, "one")).toThrow(/worked into nothing/);
  });

  it("is kept in an edition of its own, and comes back out of it as it was", () => {
    const file = encodeEdition(built, "test", "one", "");
    expect(decodeEdition(JSON.parse(JSON.stringify(file))).stitches).toEqual(built.stitches);
    expect(hashable(file)).not.toBe(hashable(encodeEdition(plain, "test", "one", "")));
    // One without any says nothing of them, and so is named as it always was.
    expect(JSON.stringify(encodeEdition(plain, "test", "one", ""))).not.toContain("bead");
  });

  it("has each on the same stitch of the same sweater knitted from the bottom up", () => {
    const up = bottomUp(built);
    const theirs = built.stitches.filter(isFabric);
    up.stitches.filter(isFabric).forEach((stitch, place) => expect(stitch.bead).toBe(theirs[up.twins!.fabric[place]].bead));
    expect(beadsIn(up.stitches)).toEqual(beadsIn(built.stitches));
  });

  it("gives a stitch with a bead a run of its own", () => {
    const { index } = countedAt(beaded, built, upTo(0));
    const runs = upcomingRuns(built.stitches, round[0] - 1, index, 5);
    expect(runs.map((run) => [run.length, run.bead])).toEqual([[2, undefined], [1, "4mm-gold"], [3, undefined], [1, "8-0-white"], [1, "8-0-white"]]);
    expect(`${runInstruction(runs[1])}${runBead(runs[1])}`).toBe("Knit 1, with a pale gold 4mm round bead");
  });

  it("does not run a rib on through one", () => {
    const rib = plain.rounds[1];
    const ribbed = buildSweater({ ...testSweater, lay: () => ({ slots: rib.map(() => 0 as const), beads: new Map<number, BeadId>([[rib[9], "8-0-white"]]) }) }, "one");
    const { index } = countedAt(beaded, ribbed, upTo(0));
    for (let at = rib[0] - 1; at < rib.at(-1)!; ) {
      const run = currentRun(ribbed.stitches, at, index)!;
      if (run.startId <= rib[9] && run.endId >= rib[9]) expect(run).toMatchObject({ length: 1, bead: "8-0-white" });
      at = run.endId;
    }
  });

  it("is said by the knitting panel: which bead, and how to put it on", () => {
    const { index } = countedAt(beaded, built, upTo(0));
    const at = (progress: number) =>
      renderToStaticMarkup(
        <KnittingPanel stitches={built.stitches} index={index} palette={{}} soFar={upTo(progress)} setProgress={() => {}} onStop={() => {}} canUndo={false} onUndo={() => {}} />,
      );
    expect(at(round[1])).toContain("With a pale gold 4mm round bead");
    expect(at(round[1])).toContain("crochet hook");
    expect(at(round[2])).not.toContain("crochet hook");
    expect(at(round[2])).toContain("with a bead");
  });

  it("lists them for its key and to buy, and says nothing of beads where there are none", () => {
    expect(beadsIn(built.stitches).map(({ bead, count }) => [bead.id, count])).toEqual([["4mm-gold", 1], ["8-0-white", 2]]);
    const list = renderToStaticMarkup(<BeadList stitches={built.stitches} />);
    expect(list).toContain("2 kinds · 3 beads");
    expect(list).toContain("2 on the jumper · buy about 10");
    // A tenth more to the ten, and not ten more than that where it comes out even.
    const many = Array.from({ length: 100 }, () => ({ ...built.stitches[round[2]] }));
    expect(renderToStaticMarkup(<BeadList stitches={many} />)).toContain("buy about 110");
    expect(renderToStaticMarkup(<BeadKey stitches={built.stitches} />)).toContain("8/0 seed");
    expect(renderToStaticMarkup(<BeadList stitches={plain.stitches} />) + renderToStaticMarkup(<BeadKey stitches={plain.stitches} />)).toBe("");
  });

  it("has every bead by a name of its own", () => {
    expect(new Set(beads.map((bead) => bead.id)).size).toBe(12);
    for (const bead of beads) expect(beadOf(bead.id)).toBe(bead);
  });
});
