import { asEdition } from "../library/editions/own";
import type { EditionFile } from "../library/editions/format";
import type { FitAnswer, FitQuestion } from "../library/fit";
import { bottomUp as turnedOver } from "./engine/bottom-up";
import { type Fit, fit, fitOptions, startAfter } from "./fit";

/**
 * The fitting, in a worker: the one way a page reaches the compiler, and
 * only when a knitter asks for the rest of their sweater to be worked out
 * again (see library/fit). The page waits on it without stopping.
 */
const scope = self as unknown as { postMessage(answer: FitAnswer): void; onmessage: ((event: MessageEvent<FitQuestion>) => void) | null };

/** The last whole sweater planned: asked for the other way up next, it is that plan turned over, and need not be planned again. */
let last: { of: string; fitted: Fit; planned: EditionFile } | undefined;

scope.onmessage = async ({ data: { design, sizeId, knitted, progress = 0, tension, round: known, option: only, earlier, bottomUp } }) => {
  // From the bottom up, the yoke the design plans first is knitted last: there is no rest to plan from part way. See mayFit.
  if (bottomUp && knitted) return scope.postMessage({ cannot: "A sweater knitted from the bottom up can only be recalculated before it is cast on." });
  // Part knitted: the round the last stitch worked is in - finished as it is charted, where it is part worked - and the first from there the design
  // can plan on from. Nothing knitted: the whole of it.
  let round: number | undefined;
  if (knitted) {
    // Made again as it was made, the round is the one it was planned from then, and no other will do.
    const at = known ?? knitted.rounds.findIndex((ids) => ids[ids.length - 1] >= progress) + 1;
    round = startAfter(design, knitted, Math.max(1, at));
    if (known !== undefined && round !== known) round = undefined;
    if (round === undefined) {
      return scope.postMessage({ cannot: "The rest of this pattern can't be worked out again from where you are: it is too late in the knitting, or this design can't be." });
    }
  }
  /*
   * Every way the design can lay the rest out, each said as it is done: one
   * that can't be is no reason to go without the others. They are ways of
   * laying out the rest of one part knitted - what to do with the years that
   * no longer fit as they were. From the cast-on there is nothing to make up
   * for, and one way: the design's own.
   */
  const options = fitOptions(design).map((option) => option.id);
  if (only !== undefined && !options.includes(only)) return scope.postMessage({ cannot: "This pattern can't be worked out that way: the design no longer has it." });
  // Or the one way it was laid out, where it is being made again as it was.
  const ways: (string | undefined)[] = only !== undefined ? [only] : knitted && options.length > 0 ? options : [undefined];
  let found = 0;
  for (const [nth, option] of ways.entries()) {
    try {
      let told = 0;
      const of = knitted ? undefined : JSON.stringify([design, sizeId, tension.stitchesPer10cm, tension.roundsPer10cm, option]);
      const again = of !== undefined && last?.of === of ? last : undefined;
      const fitted = again?.fitted ?? fit({ design, sizeId, knitted, round, tension, option, ...(earlier ? { earlier } : {}) }, (fraction) => {
        // A hundred steps is all a progress bar shows.
        const overall = (nth + fraction) / ways.length;
        if (overall - told >= 0.01) scope.postMessage({ progress: (told = overall) });
      });
      const planned = again?.planned ?? (await asEdition(fitted.knitted, design, sizeId));
      if (of !== undefined) last = { of, fitted, planned };
      // To be knitted from the bottom up: the same sweater turned over, an edition of its own, with the one it was turned from, which it is drawn as.
      let file = planned;
      if (bottomUp) {
        const up = turnedOver(fitted.knitted);
        up.twins!.from = planned.edition;
        file = await asEdition(up, design, sizeId);
      }
      scope.postMessage({
        fitted: {
          file,
          ...(bottomUp ? { twin: planned } : {}),
          ...(round === undefined ? {} : { round }),
          tension,
          finished: fitted.finished,
          notes: fitted.notes,
          // Written as it is planned, from the top down: not the pattern a sweater knitted from the bottom up is.
          written: bottomUp ? "" : fitted.written,
          ...(option ? { option } : {}),
          ...(fitted.placement ? { placement: fitted.placement } : {}),
        },
      });
      found++;
    } catch (error) {
      const said = error instanceof Error ? error.message : String(error);
      // Part knitted, what could not be worked out is the rest; from the cast-on it is the whole, and the reason is enough.
      const why = knitted ? `The rest could not be worked out: ${said}.` : `${said.charAt(0).toUpperCase()}${said.slice(1)}.`;
      if (option === undefined || (found === 0 && nth === ways.length - 1)) return scope.postMessage({ cannot: why });
      scope.postMessage({ cannot: why, option });
    }
  }
  scope.postMessage({ done: true });
};
