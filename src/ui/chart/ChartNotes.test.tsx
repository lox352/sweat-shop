import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildSweater } from "../../compiler/engine/engine";
import { testSweater, testSweaterChanged } from "../../compiler/engine/test-sweater";
import type { SweaterStitches } from "../../pattern/knitted";
import { seamLayout, viewChart } from "../../reading/counted";
import { rowName } from "../../reading/layout";
import { indexRounds, roundNames } from "../../reading/progress";
import { viewFor } from "../../reading/view";
import { chartViews } from "../../reading/views";
import { sceneOf } from "./chart-scene";
import ChartNotes from "./ChartNotes";

describe("the chart's notes on a sleeve's chart, with the body under its underarm", () => {
  /** What a screen reader is told of a sleeve's chart: each note, by what it is. */
  const notesOf = (sweater: SweaterStitches, label: string) => {
    const counted = viewFor(sweater, () => seamLayout(sweater), undefined);
    const names = roundNames(indexRounds(counted.rounds, counted.labels, counted.pieces, testSweater.pieces, counted.kinds, counted.rows));
    const view = chartViews(sweater, testSweater.pieces).find((one) => one.label === label && !one.stageOf)!;
    const { layout } = viewChart(sweater, counted, view);
    const scene = sceneOf(layout, sweater.stitches, counted.rounds);
    const html = renderToStaticMarkup(
      <ChartNotes layout={layout} turns={[]} holds={[]} needles={[]} onHold={[]} hatch={[]} names={names} breaks={scene.breaks} />,
    );
    const notes = [...html.matchAll(/<li data-note="([a-z-]+)">([^<]*)<\/li>/g)].map(([, kind, text]) => ({ kind, text }));
    // The body's rounds on the chart, in the order they were knitted.
    const shown = counted.rounds.flatMap((round, at) => (round.some((id) => layout.turned?.has(id)) ? [at] : []));
    const body = counted.rounds.flatMap((_, at) => (counted.pieces[at] === "body" ? [at] : []));
    return { notes, names, shown, body, layout };
  };
  const built = buildSweater(testSweater, "one");
  // Ten rounds under the arm to the yoke's six: longer than the chart is deep.
  const long = buildSweater(testSweaterChanged(["body"], { count: 10 }), "one");

  it("says what the body under the underarm is: upside down, from its first round after the divide down to the last on the chart", () => {
    for (const label of ["Left sleeve", "Right sleeve"]) {
      for (const [sweater, toHem] of [[built, true], [long, false]] as const) {
        const { notes, names, shown, body } = notesOf(sweater, label);
        const turned = notes.filter((note) => note.kind === "turned");
        expect(turned, label).toHaveLength(1);
        // The round after the dividing round, the body's first, to its hem where the body is short, and where it is long to the round at the chart's foot.
        expect(shown[0], label).toBe(body[1]);
        expect(shown.at(-1) === body.at(-1), label).toBe(toHem);
        expect(turned[0].text).toBe(`Under the underarm, upside down: the body knitted on from its cast-on, from ${names[shown[0]]} down to ${names[shown.at(-1)!]}.`);
      }
    }
  });

  it("says nothing of it on a chart without it", () => {
    const { notes } = notesOf(built, "Body");
    expect(notes.filter((note) => note.kind === "turned")).toHaveLength(0);
  });

  it("is torn apart only either end of the underarm, in its own row: beside the body under it, no stitches are knitted between, none left out", () => {
    for (const sweater of [built, long]) {
      const { notes, layout } = notesOf(sweater, "Left sleeve");
      const held = Math.max(...[...layout.cells.values()].filter((cell) => cell.piece === "yoke").map((cell) => cell.row));
      const torn = notes.filter((note) => note.kind === "break").map((note) => note.text.split(":")[0]);
      expect(torn).toEqual(Array(2).fill(`Torn apart in row ${rowName(layout, held)}`));
    }
  });
});
