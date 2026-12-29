import React, { useMemo } from "react";
import type { Layable } from "../../globe/relaid";
import { slots, yarnsOf } from "../../globe/lay";
import { type Earth, publishedEarth, sameEarth } from "../../globe/which";
import SweaterModel, { type SweaterModelProps } from "../components/SweaterModel";
import { type Turning, useLive } from "./useTurning";

type Props = SweaterModelProps & {
  turning: Turning<Earth>;
  /** What its jumper is, as something to lay a globe on: asked for once the Earth is turned, and not before. */
  layable: () => Layable;
};

/** The jumper on a globe's stage, in the yarns of the Earth in hand as it is turned. */
const EarthStage: React.FC<Props> = ({ turning, layable, ...model }) => {
  const earth = useLive(turning);
  // With the Earth it was published with, it is as it was knitted.
  const dyed = useMemo(() => {
    const fabric = sameEarth(earth, publishedEarth) ? undefined : layable()(earth);
    return fabric && { yarns: yarnsOf(fabric, earth), slots };
  }, [earth, layable]);
  return <SweaterModel {...model} dyed={dyed} />;
};

export default EarthStage;
