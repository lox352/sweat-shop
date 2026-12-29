import React, { useId } from "react";
import type { Sky } from "../../../globe/sky/which";
import OptionCard from "../../components/OptionCard";
import LaidPage from "../LaidPage";
import type { Choosing } from "../useLaid";
import { type Turning, useLive } from "../useTurning";

/** How the sky is laid on the jumper, as any globe is; and which side of its stars it is seen from. */
const SkyLaidPage: React.FC<{ turning: Turning<Sky>; choosing: Choosing }> = ({ turning, choosing }) => {
  const sky = useLive(turning);
  const heading = useId();
  /** The same stars stay at the front, the same way up: see sky/places' asSeen. */
  const seen = (outside: boolean) => {
    const { lon, tilt, ...now } = turning.now();
    if (now.outside !== outside) turning.turn({ ...now, lon: -lon, tilt: -tilt, outside }, true);
  };
  return (
    <LaidPage turning={turning as unknown as Turning} choosing={choosing}>
      <section aria-labelledby={heading}>
        <h3 id={heading}>Seen from</h3>
        <div className="earth-choices">
          <OptionCard className="earth-place" label="The Earth" about="As it is over your head" chosen={!sky.outside} onChoose={() => seen(false)} />
          <OptionCard className="earth-place" label="Outside" about="The other way round, as a globe has it" chosen={sky.outside} onChoose={() => seen(true)} />
        </div>
      </section>
    </LaidPage>
  );
};

export default SkyLaidPage;
