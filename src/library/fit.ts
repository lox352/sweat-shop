import type { Design, Measurements, Placement, Tension } from "../pattern/design";
import type { SweaterStitches } from "../pattern/knitted";
import type { EditionFile } from "./editions/format";

/**
 * The rest of a sweater worked out again for its knitter, on their device.
 *
 * Everything else the site shows of a pattern is an edition, worked out once
 * for everybody and read; nothing a page loads can work one out. This is the
 * one exception, and a deliberate one: a knitter whose tension is not the
 * pattern's asks, once, for the rest to be planned for the stitches on their
 * needles, and it is - by the design's own planner, in a worker fetched when
 * they ask and not before (see compiler/fit.worker). It can take a while, and
 * the page says so; what comes back is an edition of the project's own (see
 * editions/own), and what the knitter is shown before they take it.
 */

export interface FitQuestion {
  design: string;
  sizeId: string;
  /** The knitting in hand, and how many of its stitches are worked. Neither, for a whole sweater from the cast-on (see Design.fitting). */
  knitted?: SweaterStitches;
  progress?: number;
  /** The knitter's own tension. */
  tension: Tension;
  /**
   * The round the rest is planned from and the one way it is laid out, where
   * they are known already and not to be found: knitting made again as it
   * was made (see remake).
   */
  round?: number;
  option?: string;
  /** The rounds earlier plans of this knitting began after, where the project knows them: see the compiler's FitAsk.earlier. */
  earlier?: number[];
  /**
   * The whole sweater, to be knitted from the bottom up: planned from the top
   * down, as the design plans it, and turned over (see
   * compiler/engine/bottom-up). Only ever from the cast-on: see mayFit.
   */
  bottomUp?: boolean;
}

export interface Fitted {
  /** The whole sweater - the rounds knitted, and the rest - as an edition. */
  file: EditionFile;
  /**
   * Knitted from the bottom up, the same sweater from the top down, as it was
   * planned: what it is drawn as, stitch for stitch, in that one's shape. See
   * SweaterModel. Kept with it.
   */
  twin?: EditionFile;
  /** The round the rest begins after: the round the knitter is in, finished as it is charted, or the first after it the design can plan on from. None, for a whole sweater from the cast-on. */
  round?: number;
  tension: Tension;
  /** What it will measure. */
  finished: Measurements;
  /** What the knitter should know of it, a sentence each. */
  notes: string[];
  /** The rest, written out as a pattern: from the top down, as it is planned, and so none for a sweater knitted from the bottom up. */
  written: string;
  option?: string;
  /** Where the bands planned afresh sit, for a design whose colourways follow that: see Placement. */
  placement?: Placement;
}

/**
 * Whether the rest of a knitting might still be worked out again: its design
 * can be from part knitted, and nothing is on hold yet - the whole sweater
 * is still one round on the needles. The design has the last word, when it
 * is asked. Never one knitted from the bottom up, which is planned from the
 * neck down, as every design is, and turned over: the yoke it plans first is
 * the last of it to be knitted.
 */
export const mayFit = (design: Design, knitted: SweaterStitches, progress: number): boolean =>
  !knitted.bottomUp && !!design.fitting?.partWay && !knitted.holds.some((held) => held.heldAt <= progress);

/**
 * What the worker says back: how far it has got; each of the design's ways
 * of laying the rest out as it is worked out, or why that one can't be; and
 * that it has done. `cannot` with no option is the whole asking: none can be.
 */
export type FitAnswer = { progress: number } | { fitted: Fitted } | { cannot: string; option?: string } | { done: true };

/** One of a design's ways that could not be worked out, and why. */
export interface Unfitted {
  option?: string;
  why: string;
}

/** The part of the site that works a fit out could not be fetched, or stopped: nothing is known of the fit. */
export class FitterLost extends Error {
  constructor() {
    super("The pattern could not be worked out: the part of the site that does it could not be fetched, or stopped. Check your connection and try again.");
  }
}

/** Somewhere that fits are worked out, one asked after another is done. */
export interface Fitter {
  /**
   * Ask for the rest of a sweater at a knitter's tension, every way its
   * design can lay it out. `progress` is told how far the working out has
   * got, from 0 to 1, and `fitted` each way as it is done. Resolves, when
   * all are, with those that could not be; rejects, with something to say to
   * the knitter, where none could be: FitterLost, where it was not the
   * asking that was at fault.
   */
  ask: (question: FitQuestion, on: { progress?: (fraction: number) => void; fitted: (fitted: Fitted) => void }) => Promise<Unfitted[]>;
  /** Stop, whatever is being worked out: it is never answered. */
  stop: () => void;
}

/** A worker, fetched when it is first asked, and kept for whatever is asked next. */
export const fitter = (): Fitter => {
  let worker: Worker | undefined;
  const stop = () => {
    worker?.terminate();
    worker = undefined;
  };
  return {
    stop,
    ask: (question, on) =>
      new Promise((resolve, reject) => {
        const unfitted: Unfitted[] = [];
        const at = (worker ??= new Worker(new URL("../compiler/fit.worker.ts", import.meta.url), { type: "module" }));
        at.onmessage = ({ data }: MessageEvent<FitAnswer>) => {
          if ("progress" in data) on.progress?.(data.progress);
          else if ("fitted" in data) on.fitted(data.fitted);
          else if ("done" in data) resolve(unfitted);
          else if (data.option !== undefined) unfitted.push({ option: data.option, why: data.cannot });
          else reject(new Error(data.cannot));
        };
        at.onerror = () => {
          stop();
          reject(new FitterLost());
        };
        at.postMessage(question);
      }),
  };
};

/** Ask for one fit, and be done with where it is worked out: see Fitter. */
export const askForFit = (question: FitQuestion, on: Parameters<Fitter["ask"]>[1]): { done: Promise<Unfitted[]>; cancel: () => void } => {
  const one = fitter();
  return { done: one.ask(question, on).finally(one.stop), cancel: one.stop };
};
