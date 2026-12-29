import React, { useMemo } from "react";
import type { Fabric } from "../../globe/fabric";
import { slots, yarnsOf } from "../../globe/lay";
import { publishedEarth, sameEarth } from "../../globe/which";
import SweaterModel, { type SweaterModelProps } from "../components/SweaterModel";
import { type Turning, useLiveEarth } from "./useTurning";

type Props = SweaterModelProps & {
  turning: Turning;
  /** What its jumper is, as something to lay a globe on: asked for once the Earth is turned, and not before. */
  layable: () => Fabric;
};

/** The jumper on a globe's stage, in the yarns of the Earth in hand as it is turned. */
const EarthStage: React.FC<Props> = ({ turning, layable, ...model }) => {
  const earth = useLiveEarth(turning);
  // With the Earth it was published with, it is as it was knitted.
  const dyed = useMemo(() => (sameEarth(earth, publishedEarth) ? undefined : { yarns: yarnsOf(layable(), earth), slots }), [earth, layable]);
  return <SweaterModel {...model} dyed={dyed} />;
};

export default EarthStage;
