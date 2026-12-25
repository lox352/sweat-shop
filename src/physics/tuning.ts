/**
 * The dials of the settling. Nothing on the site reads them: it draws
 * sweaters already settled, and only the scripts settle one.
 *
 * Whatever acts over time is said by the second, not by the step, so that a
 * settle taken in finer steps comes to the same place and only gets there
 * more exactly.
 */
export interface Tuning {
  /** Substeps a second of simulated time, and passes over every tie in each. */
  rate: number;
  passes: number;
  /** Down, in centimetres a second a second. Less than Earth's, which is how the wool is as stiff as it is for its weight: thick knitting holds itself off a hollow, and does not cling. */
  gravity: number;
  /** How fast motion dies away, a second: by e in one over this. The same of `friction`, `spring` and `square`. */
  damping: number;
  /** How thick the fabric is: a stitch's middle comes no nearer the skin, in centimetres. */
  thickness: number;
  /** How fast a stitch on the skin stops sliding over it: wool on skin hardly slides. */
  friction: number;
  /** How much longer than its yarn a rope may be pulled, and how much shorter it may be pushed, along a round and down a column, as shares of it. A rib's round, as a share of the width it lies at. */
  stretch: number;
  bunchAcross: number;
  bunchDown: number;
  /** How wide a rib lies left to itself, as a share of the same stitches plain, and how far it gives to a pull. */
  ribWidth: number;
  ribCompliance: number;
  /** How fast a fold comes out, along a round and up a column; and how far to either side each is felt for, in centimetres. */
  spring: number;
  springAcross: number[];
  springDown: number[];
  /** How fast a column that leans comes back square to its rounds. */
  square: number;
  /**
   * How much harder than gravity the hem and the cuffs are pulled down, and
   * for how long: a sweater put on is tugged straight, and left to fall it
   * catches on the hips and the elbows and stays there.
   */
  tug: number;
  tugSeconds: number;
  /** At rest when the average stitch gets anywhere at less than this, in centimetres a second, from one `restSeconds` to the next. */
  restSpeed: number;
  restSeconds: number;
  /** Given up on after this long. */
  mostSeconds: number;
}

export const defaultTuning: Tuning = {
  rate: 1200,
  passes: 6,
  gravity: 400,
  damping: 9,
  thickness: 0.3,
  friction: 6650,
  stretch: 1,
  bunchAcross: 0.85,
  bunchDown: 0.93,
  ribWidth: 0.78,
  ribCompliance: 2e-6,
  spring: 400,
  springAcross: [0.3, 0.6, 1.2],
  springDown: [0.5, 1.6],
  square: 3000,
  tug: 3,
  tugSeconds: 0.8,
  restSpeed: 0.1,
  restSeconds: 0.2,
  mostSeconds: 4,
};
