import React from "react";
import { type ChartLayout, rowName } from "../../reading/layout";
import type { Hold, Join, NeedleChange, Turn } from "./chart-marks";
import { type HoldRegion, pieceName } from "../../reading/holds";
import type { MarkerLine } from "../../reading/view";
import type { Break } from "./breaks";

/**
 * What the chart marks besides its stitches, in words: where the knitting is
 * joined, where the needles change, where sleeves go on hold, where a short
 * row turns, what is on hold now, which rows are hatched, where the chart
 * is torn apart, and the body under a sleeve's underarm, upside down.
 *
 * A chart drawn on canvases has nothing in it for a screen reader to find, as
 * the vectors' titles were, so it is said here instead, beside the chart and
 * unseen. Each item carries what it is in `data-note`.
 */
const ChartNotes: React.FC<{
  layout: ChartLayout;
  join?: Join;
  turns: Turn[];
  holds: Hold[];
  needles: NeedleChange[];
  onHold: HoldRegion[];
  hatch: [number, number][];
  /** What each round is called: "Body, round 76". */
  names?: string[];
  /** The sweater's pieces, to name what is on hold. */
  pieces?: { id: string; label: string }[];
  /** The stitch markers on the needles, each a line up the chart. */
  markers?: MarkerLine[];
  /** Where the chart is torn, what is between two stitches side by side left out. */
  breaks?: Break[];
}> = ({ layout, join, turns, holds, needles, onHold, hatch, names, pieces, markers = [], breaks = [] }) => {
  const roundName = (id: number) => {
    const round = layout.cells.get(id)?.round;
    return round === undefined ? "" : names?.[round - 1] ?? `round ${round}`;
  };
  // A row as the margin numbers it: see rowName.
  const row = (at: number) => rowName(layout, at);
  // What is on hold, once a holder: a block held a part at a time, as an underarm is from the bottom up, is more than one region.
  const onHoldOnce = onHold.filter((region, k) => onHold.findIndex((one) => one.holder === region.holder) === k);
  // The body turned over under a sleeve's underarm (see ChartLayout.turned): its stitch highest up, just under the cast-on, and lowest.
  let top: number | undefined;
  let foot: number | undefined;
  const rowOf = (id: number) => layout.cells.get(id)?.row ?? 0;
  for (const id of layout.turned ?? []) {
    if (!layout.cells.has(id)) continue;
    if (top === undefined || rowOf(id) > rowOf(top)) top = id;
    if (foot === undefined || rowOf(id) < rowOf(foot)) foot = id;
  }
  return (
    <ul className="chart-notes visually-hidden" aria-label="Marked on the chart">
      {join && <li data-note="join">Joined in the round after {names?.[join.after - 1] ?? `round ${join.after}`}.</li>}
      {needles.map((change, at) => (
        <li key={`needles-${at}`} data-note="needles">
          The needles are changed to {change.to}mm{change.where ? ` after ${change.where}` : ""}.
        </li>
      ))}
      {holds.map((hold) => (
        <li key={`hold-${hold.before}`} data-note="hold">
          {`${hold.count} stitches go on hold for the ${hold.label.toLowerCase()} in ${roundName(hold.before)}.`}
        </li>
      ))}
      {turns.map((turn) => (
        <li key={`turn-${turn.last}`} data-note="turn">
          A short row turns at the end of {roundName(turn.last)}.
        </li>
      ))}
      {onHoldOnce.map((region) => (
        <li key={`on-hold-${region.heldAt}`} data-note="on-hold">
          {`On hold, crosshatched: the stitches held for the ${pieceName(region.holder, pieces).toLowerCase()}, and everything to be knitted from them.`}
        </li>
      ))}
      {markers.map((line) => (
        <li key={`marker-${line.marker}-${line.from}`} data-note="marker">
          {`A marker for ${line.marker} runs up the chart from row ${row(line.from)} to row ${row(line.to)}.`}
        </li>
      ))}
      {top !== undefined && foot !== undefined && (
        <li data-note="turned">
          {`Under the underarm, upside down: the body knitted on from its cast-on, from ${roundName(top)} down to ${roundName(foot)}.`}
        </li>
      )}
      {breaks.map((one) => (
        <li key={`break-${one.right}-${one.from}`} data-note="break">
          {`Torn apart ${one.from === one.to ? `in row ${row(one.from)}` : `from row ${row(one.from)} to row ${row(one.to)}`}: the ${one.between} stitches knitted between the stitches either side are not on this chart.`}
        </li>
      ))}
      {hatch.map(([from, to]) => (
        <li key={`hatch-${from}`} data-note="hatch">
          {from === to ? `Row ${row(from)} is hatched` : `Rows ${row(from)} to ${row(to)} are hatched`}: worked with the other side towards you.
        </li>
      ))}
    </ul>
  );
};

export default ChartNotes;
