import type { Held } from "../../pattern/rounds";
import type { Stitch } from "../../pattern/Stitch";
import { pieceName } from "../../reading/holds";
import type { Position } from "../../reading/progress";
import type { StepWords } from "./KnittingPanel";

/**
 * The steps of a sweater knitted from the bottom up, in words of their own
 * (see compiler/engine/bottom-up): the knitting panel's are for the top down,
 * where stitches go on hold for a piece to be begun from them, and an
 * underarm is cast on in their place.
 *
 * From the bottom up, a sleeve is done once it reaches the armhole: it goes
 * on hold, its underarm on one length of waste yarn, to be grafted to the
 * body's at the end, and the rest on another, until the yoke's joining round
 * knits across it. The round begins in the middle of the underarm, so the
 * underarm goes on hold in two parts, the first and last of the round, and
 * the yarn is cut once the last is held. In the joining round the body's
 * underarms go on hold, each where a sleeve joins it. Grafting the
 * underarms is the panel's own step.
 */
export const stepsUp = (pieces: readonly { id: string; label: string }[], holds: readonly Held[]) => {
  const name = (id: string) => pieceName(id, pieces);
  const lower = (id: string) => name(id).toLowerCase();
  // Each run of steps that holds some of a sleeve, its underarm's or the rest's, in the order they are worked.
  const runsOf = (sleeve: string) =>
    holds
      .filter((held) => held.holder === sleeve || held.holder === `${sleeve}-underarm`)
      .flatMap((held) => held.parts.map((part) => part.at))
      .sort((a, b) => a - b);
  return (step: Stitch, position: Position): StepWords | undefined => {
    const holder = step.holder ?? "";
    if (step.type === "hold") {
      const count = position.holdNext?.count ?? 0;
      const last = position.holdNext?.last;
      const sleeve = /^(sleeve-(?:left|right))(-underarm)?$/.exec(holder);
      if (sleeve) {
        const runs = runsOf(sleeve[1]);
        // Once the last of the sleeve is held, it is done, and the yarn it was knitted with is cut.
        const done = runs[runs.length - 1] === last ? " Then cut the yarn, leaving a tail to weave in: the sleeve is done." : "";
        if (!sleeve[2]) {
          return {
            heading: `Put the ${lower(holder)} on hold`,
            how:
              `Slip the next ${count} stitches onto a second length of waste yarn: all of the sleeve but its underarm. They wait there until the ` +
              `yoke's joining round knits across them, and on the chart they are crosshatched while they wait.${done}`,
          };
        }
        const underarm = holds.find((held) => held.holder === holder);
        const parts = underarm?.parts ?? [];
        const part = parts.findIndex((one) => one.at === last);
        const all = underarm?.stitches.length ?? count;
        const half = count * 2 === all;
        if (parts.length > 1 && part > 0) {
          return {
            heading: "Put the rest of the underarm on hold",
            how: `Slip the last ${count} stitches of the round onto the underarm's waste yarn, beside the others.${done}`,
          };
        }
        return {
          heading: "Put the underarm on hold",
          how:
            (parts.length > 1
              ? `Slip the next ${count} stitches onto waste yarn: ${half ? "half" : `the first ${count} of`} the ${lower(holder)}, which the round ` +
                `begins in the middle of. ${half ? "The other half" : "The rest"} are the round's last ${all - count}, and join them once the sleeve is held. `
              : `Slip the next ${count} stitches onto waste yarn: the ${lower(holder)}. `) +
            `They wait there while the body and the yoke are knitted, and are then grafted to the body's, stitch for stitch. On the chart they are ` +
            `crosshatched while they wait.${done}`,
        };
      }
      const side = /^body-(left|right)-underarm$/.exec(holder)?.[1];
      if (side) {
        return {
          heading: `Put the ${side} underarm on hold`,
          how:
            `Slip the next ${count} stitches onto waste yarn: the ${lower(holder)}, where the ${lower(`sleeve-${side}`)} joins the body. ` +
            `Once the yoke is knitted they are grafted to the sleeve's underarm, stitch for stitch.`,
        };
      }
      return undefined;
    }
    if (step.type === "resume" && holder.startsWith("sleeve-")) {
      const count = position.resumeNext?.count ?? 0;
      return {
        heading: `Knit across the ${lower(holder)}`,
        how:
          `Slip the ${count} stitches held for the ${lower(holder)} onto the left needle, and knit on across them: from here the sleeve is part of the ` +
          `yoke. On the chart the crosshatch comes off it.`,
      };
    }
    return undefined;
  };
};
