import { useEffect, useState } from "react";
import type { Design } from "../pattern/design";
import type { SweaterStitches } from "../pattern/knitted";
import { loadEdition } from "../library/editions";
import { knittingToHand } from "../library/knitting";

/**
 * The edition a sweater knitted from the bottom up was turned over from, once
 * it is to hand: fetched, or the project's own, kept on the device with it.
 * Nothing, where it is from the top down or can't be had; and whether it is
 * still on its way.
 */
export const useTwin = (sweater: Design, sizeId: string, from: string | undefined): { twin?: SweaterStitches; coming: boolean } => {
  const toHand = from ? knittingToHand(sweater, sizeId, from) : undefined;
  /** The one last asked for that has been answered, to hand now or not to be had. */
  const [answered, setAnswered] = useState<string>();
  useEffect(() => {
    if (!from || toHand) return;
    let live = true;
    const answer = () => live && setAnswered(from);
    void loadEdition(sweater.id, sizeId, from).then(answer, answer);
    return () => {
      live = false;
    };
  }, [sweater, sizeId, from, toHand]);
  return { twin: toHand, coming: !!from && !toHand && answered !== from };
};
