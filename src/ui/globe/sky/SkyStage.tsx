import React, { useMemo } from "react";
import type { Layable } from "../../../globe/relaid";
import { layOut, skySlots } from "../../../globe/sky/lay";
import { type Sky, publishedSky, sameSky } from "../../../globe/sky/which";
import SweaterModel, { type SweaterModelProps } from "../../components/SweaterModel";
import { type Turning, useLive } from "../useTurning";

type Props = SweaterModelProps & {
  turning: Turning<Sky>;
  /** What its jumper is, as something to lay a globe on: asked for once the sky is turned, and not before. */
  layable: () => Layable;
};

/** The jumper on a sky's stage, in the yarns and the beads of the sky in hand as it is turned. */
const SkyStage: React.FC<Props> = ({ turning, layable, ...model }) => {
  const sky = useLive(turning);
  // With the sky it was published with, it is as it was knitted.
  const dyed = useMemo(() => {
    const fabric = sameSky(sky, publishedSky) ? undefined : layable()(sky);
    if (!fabric) return undefined;
    const { yarns, at, beads } = layOut(fabric, sky);
    return { yarns, slots: skySlots, strung: { at, beads } };
  }, [sky, layable]);
  return <SweaterModel {...model} dyed={dyed} />;
};

export default SkyStage;
