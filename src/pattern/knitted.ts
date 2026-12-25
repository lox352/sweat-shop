import type { Held, RoundKind } from "./rounds";
import type { Knitting } from "./knitting";
import type { Stitch } from "./Stitch";

/**
 * A size of a design, knitted: its stitches and steps in the order they are
 * worked (see Stitch), the rounds they fall in, and what is put on hold.
 *
 * This is what everything that shows a sweater reads - the chart, the
 * knitting panel, the row counter, the sweater in three dimensions, the
 * yardage - and all any of them wants. The engine makes one from a design
 * (compiler/engine/engine), and an edition is one frozen, which decodes to the same
 * again (library/editions): neither the chart nor an edition knows
 * anything of how a pattern is written or worked out.
 */
export interface SweaterStitches {
  stitches: Stitch[];
  rounds: number[][];
  /** A label per round, for the chart's margin: "Border, row 3". */
  roundLabels: string[];
  /** The piece each round belongs to. */
  roundPieces: string[];
  /** Whether each is a round or a short row, and from which side: see Needles.row. */
  roundKinds: RoundKind[];
  /** Every run of stitches put on hold, and when it is taken up again: see Needles.Held. */
  holds: Held[];
  /** The rounds after which the needles are changed, 1-based. */
  needleChanges: number[];
  /** The counts the design names; see Size.checks. */
  checks: Record<string, number>;
  /** How tall a round is, in the units the stitches are laid out in. */
  roundHeight: number;
  /** The knitting as the physics sees it, its rounds worked from each piece's seam: see pattern/knitting. */
  knitting: Knitting;
  /**
   * Knitted from the bottom up: each piece begun with a cast-on of its own -
   * the sleeves, then the body - and all of them joined into the last, the
   * yoke, which ends at the neck. Its chart is the yoke over the rest (see
   * reading/layout's layOutUp), each piece counts its own rounds (upRows),
   * and its views are a chart for each piece and the whole (reading/views).
   */
  bottomUp?: boolean;
  /** Knitted from the bottom up, where each stitch is in the same sweater knitted from the top down: see Twins. */
  twins?: Twins;
}

/**
 * A sweater knitted from the bottom up is the same sweater knitted from the
 * top down, turned over: every stitch of its fabric is one of that one's,
 * where it is and in its yarn - its twin - a few make-ones apart (see
 * compiler/engine/bottom-up). So it comes to rest as that one does, and
 * needs no shape of its own: that one's, stitch by stitch.
 */
export interface Twins {
  /** The edition of the sweater knitted from the top down: its shape is this one's. See library/editions. */
  from?: string;
  /** For each stitch of this fabric, in id order, its twin's place among that one's: counted as a picture of it draws them, its fabric in id order. */
  fabric: Int32Array;
  /** A stitch beside one that one has and this has not, which stands half way over it: this fabric's place, and that one's. */
  over: Map<number, number>;
}

/**
 * A stitch knitted from a chart cell that only spaces the pattern out (see
 * ChartCell.spacer), for a picture of the sweater to leave out. Kept as a plain
 * mark on the stitch, not a field of the Stitch type: that type is part of
 * what a settled sweater is keyed on, and the mark is no part of its shape.
 */
export const markSpacer = (stitch: Stitch) => Object.assign(stitch, { spacer: true });
export const isSpacer = (stitch: Stitch | undefined): boolean => !!(stitch as { spacer?: true } | undefined)?.spacer;
