import { Stitch, isStep } from "../../pattern/Stitch";
import { ChartLayout, isSecondLoop } from "../../reading/layout";
import type { RoundKind } from "../../pattern/rounds";
import { Mark, castOnPartWayMark, forkMark, makeOneMark, markFor } from "../../reading/stitch-marks";
import { castOnPartWay } from "../../reading/stitch-key";
import { type Face, seenFrom } from "../../reading/sides";
import { doneWith, holdFrom } from "../../reading/spans";
import { pieceName } from "../../reading/holds";
import type { SoFar } from "../../reading/places";
import { loopsOnNeedles } from "../../reading/segments";

export type { Face };

/**
 * The mark a stitch carries on the chart, which can depend on its neighbours.
 *
 * Nearly always the stitch's own, as it looks from the side the chart shows:
 * from the right side, what it is there - a short row purled back from the
 * wrong side is knits - and from the wrong side, its pair from behind, every
 * knit a purl and every purl a knit; see sides.ts. The exception is a KFB:
 * one instruction that makes two stitches, so it is drawn as one mark across
 * both cells - a fork from the stitch below to each of them - and the new
 * stitch carries nothing of its own, being made rather than worked. So are a
 * KBF, and a PFB and a PBF, the two from behind; see forkMark.
 */
export const markAt = (
  stitch: Stitch,
  byId: Map<number, Stitch>,
  layout: ChartLayout,
  /** Which way this pattern's make-ones lean, if it says. */
  makeOneLean?: "left" | "right",
  /** The side of the sweater the chart shows. */
  face: Face = "right",
): Mark | undefined => {
  if (isSecondLoop(stitch, byId)) return undefined;
  const shown = seenFrom(stitch, face);
  if (shown === "castOn" && castOnPartWay(stitch.id, (id) => byId.get(id))) return castOnPartWayMark;
  if (shown === "m1" || shown === "m1p") return makeOneMark(makeOneLean, shown === "m1p");
  if (shown === "m1r") return makeOneMark("right", false);
  if (shown !== "kfb" && shown !== "pfb" && shown !== "kbf" && shown !== "pbf") return markFor(shown);

  const at = layout.cells.get(stitch.id);
  const made = byId.get(stitch.id + 1);
  const madeAt = made && isSecondLoop(made, byId) ? layout.cells.get(made.id) : undefined;
  if (!at || !madeAt || madeAt.round !== at.round) return undefined;
  // Column 1 is at the right, so a higher column is further left.
  const centre = (column: number) => 0.5 + at.column - column;
  const parentAt = layout.cells.get(stitch.links[0]);
  const purled = shown === "pfb" || shown === "pbf";
  return forkMark(centre(parentAt?.column ?? at.column), [0.5, centre(madeAt.column)], purled);
};

/**
 * Worked out once for a sweater's stitches and rounds - and whatever else is
 * asked of it, as it is - however many charts ask: a chart is made afresh
 * for each view of the knitting, a sleeve put on hold or taken up, and these
 * are the same for every view. Worked out again in each, they were a fifth
 * of the tap that put a sleeve on hold, on a phone.
 */
const perSweater = <R, A = undefined>(work: (stitches: Stitch[], rounds: number[][], also?: A) => R) => {
  const kept = new WeakMap<Stitch[], WeakMap<number[][], Map<A | undefined, R>>>();
  return (stitches: Stitch[], rounds: number[][], also?: A): R => {
    let byRounds = kept.get(stitches);
    if (!byRounds) kept.set(stitches, (byRounds = new WeakMap()));
    let byAlso = byRounds.get(rounds);
    if (!byAlso) byRounds.set(rounds, (byAlso = new Map()));
    if (!byAlso.has(also)) {
      // A few at most: anything else asked of it is the page's, kept the same between renders.
      if (byAlso.size >= 8) byAlso.clear();
      byAlso.set(also, work(stitches, rounds, also));
    }
    return byAlso.get(also)!;
  };
};

/** Where the needles change: after which round, and to what size. */
export interface NeedleChange {
  after: number;
  to: number;
  /** What that round is called, where the chart knows: "Body, round 97". */
  where?: string;
  /**
   * Not a change between two rounds but held stitches taken up onto other
   * needles, to begin a piece - a sleeve onto the main needles after the
   * body's hem rib. The chart draws no rule for it.
   */
  takeUp?: boolean;
}

/**
 * The needle changes among these rounds, each placed after the last round
 * worked before it. Only those with fabric on both sides are drawn: not one
 * made with the needles empty, as a piece cast on from nothing is begun -
 * nothing of it is knitted yet, and the last round worked is another
 * piece's (see reading/segments).
 */
export const needleChangesIn = perSweater((
  stitches: Stitch[],
  rounds: number[][],
  /** What each round is called. */
  names?: string[],
): NeedleChange[] => {
  const roundOf = new Map<number, number>();
  rounds.forEach((ids, index) => ids.forEach((id) => roundOf.set(id, index + 1)));
  const out: NeedleChange[] = [];
  const loops = loopsOnNeedles(stitches);
  let last = 0;
  for (const stitch of stitches) {
    last = roundOf.get(stitch.id) ?? last;
    if (stitch.type === "needles" && stitch.needles !== undefined && last > 0 && last < rounds.length && loops[stitch.id] > 0) {
      out.push({ after: last, to: stitch.needles, ...(names?.[last - 1] ? { where: names[last - 1] } : {}) });
    }
    const before = stitches[stitch.id - 1]?.needles;
    if (stitch.type === "resume" && stitch.needles !== undefined && before !== undefined && stitch.needles !== before) {
      out.push({ after: last, to: stitch.needles, takeUp: true });
    }
  }
  return out;
});

/**
 * Where the knitting is joined in the round: after which round, and the
 * stitches either side of the step - the last of that round, and the first
 * of the next, where the chart draws the round leaving and coming back in.
 */
export interface Join {
  after: number;
  last: number;
  first: number;
}

export const joinIn = perSweater((stitches: Stitch[], rounds: number[][]): Join | undefined => {
  const step = stitches.find((stitch) => stitch.type === "join");
  if (!step) return undefined;
  const after = rounds.findIndex((ids) => ids.includes(step.id - 1)) + 1;
  const next = rounds[after];
  if (after < 1 || !next) return undefined;
  return { after, last: step.id - 1, first: next[0] };
});

/**
 * Where a piece's stitches are put on hold, part way through a round - a
 * sleeve's, in the dividing round - and the stitches either side of the
 * step, which the chart draws a bar between: the last worked before it, and
 * the first after, which is the first of the underarm cast on in their place.
 */
export interface Hold {
  before: number;
  after: number;
  holder: string;
  count: number;
  /** What the held stitches are for: "Right sleeve". */
  label: string;
}

export const holdsIn = perSweater((
  stitches: Stitch[],
  rounds: number[][],
  pieces: { id: string; label: string }[] = [],
): Hold[] => {
  const roundOf = new Map<number, number>();
  rounds.forEach((ids, index) => ids.forEach((id) => roundOf.set(id, index)));
  const out: Hold[] = [];
  for (const stitch of stitches) {
    // Once for a run of them, at its first step.
    if (stitch.type !== "hold" || !stitch.holder || doneWith(stitches, stitch.id)?.start !== stitch.id) continue;
    let before = stitch.id - 1;
    while (before > 0 && isStep(stitches[before])) before--;
    let after = stitch.id + 1;
    while (after < stitches.length && isStep(stitches[after])) after++;
    const round = roundOf.get(before);
    if (round === undefined || roundOf.get(after) !== round) continue;
    const label = pieceName(stitch.holder, pieces);
    out.push({ before, after, holder: stitch.holder, count: holdFrom(stitches, stitch.id).count, label });
  }
  return out;
});

/**
 * Where a short row turns: the last stitch of the row - the one the turn makes
 * a double stitch of - and the next before it, which say which way the row
 * was going when it turned.
 */
export interface Turn {
  last: number;
  before: number;
}

export const turnsIn = perSweater((stitches: Stitch[], rounds: number[][]): Turn[] => {
  const roundOf = new Map<number, number>();
  rounds.forEach((ids, index) => ids.forEach((id) => roundOf.set(id, index)));
  const out: Turn[] = [];
  for (const stitch of stitches) {
    if (stitch.type !== "turn") continue;
    const round = roundOf.get(stitch.id - 1);
    if (round === undefined) continue;
    const ids = rounds[round];
    if (ids.length < 2) continue;
    out.push({ last: ids[ids.length - 1], before: ids[ids.length - 2] });
  }
  return out;
});

/**
 * Where the needle is on a chart, and so which round the knitting is in, once
 * `progress` stitches are worked: the stitch to be worked next, where it is
 * on the chart (`onChart`). When a step comes first - a sleeve going on hold
 * part way round, a change of needles - that is the stitch after the step: a
 * step has no cell to mark, and the knitting goes on from there.
 *
 * It may not be on the chart showing. A sleeve about to be taken up is on the
 * chart of the knitting its stitches were held from, the body's from the top
 * down, until its first stitch is picked up, which is on its own: the needle
 * is then at the underarm, at the stitch that one is picked up out of, where
 * the round of the sleeve begins - wherever the last stitch worked is, at the
 * body's hem or on another sleeve, or not worked yet, the pieces knitted in
 * any order. And a sleeve going on hold is followed by the underarm cast on
 * in its place, on the chart of what is left on the needles, not shown until
 * the step is taken: the needle is then at the last stitch worked before it.
 */
export const needleOn = (stitches: Stitch[], progress: number, onChart: (id: number) => boolean): number => {
  let next = progress + 1;
  while (stitches[next] && isStep(stitches[next])) next++;
  if (onChart(next)) return next;
  const from = stitches[next]?.from;
  if (from !== undefined && onChart(from)) return from;
  let id = Math.min(progress, stitches.length - 1);
  while (id > 0 && isStep(stitches[id])) id--;
  return onChart(id) ? id : next;
};

/**
 * Which side of the sweater is towards you where the knitting has got to:
 * the right side, but for while a short row is being purled back. Every turn
 * worked turns the work over, so it is how many of them have been worked in
 * the piece in hand, odd or even: each piece is begun right side out, on
 * needles that hold nothing else (see reading/segments).
 */
export const faceAfter = (turnIds: number[], soFar: SoFar): Face =>
  turnIds.filter((id) => id >= soFar.from && id <= soFar.progress).length % 2 === 1 ? "wrong" : "right";

/**
 * The rows worked with the other side towards you from `face`, in runs,
 * first and last, numbered from 1: what the chart hatches. With the right side
 * towards you they are the short rows purled back; with the wrong side, every
 * other row there is.
 */
export const otherFaceRows = (
  /** Each round's row; see ChartLayout.roundRows. */
  roundRows: readonly number[],
  kinds: readonly (RoundKind | undefined)[],
  face: Face,
): [number, number][] => {
  const rows = new Set<number>();
  roundRows.forEach((row, index) => {
    if ((kinds[index] === "wrong" ? "wrong" : "right") !== face) rows.add(row);
  });
  const runs: [number, number][] = [];
  for (const row of [...rows].sort((a, b) => a - b)) {
    const last = runs[runs.length - 1];
    if (last && last[1] === row - 1) last[1] = row;
    else runs.push([row, row]);
  }
  return runs;
};
