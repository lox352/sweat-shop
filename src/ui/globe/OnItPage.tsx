import React, { useId } from "react";
import type { Earth } from "../../globe/which";
import OptionCard from "../components/OptionCard";
import { SettingRow, Toggle } from "../components/ui/SettingRow";
import { type Turning, useLiveEarth } from "./useTurning";
import "./globe.css";

/** How many of a jumper's rounds there are, and how many of them are in three yarns or more. */
export interface Crowded {
  rounds: number;
  crowded: number;
}

/**
 * What of the Earth is knitted, and in how many yarns at once: the choices a
 * knitter has over the map itself, whichever way it is turned. Each is in the
 * jumper on the stage as soon as it is made.
 */
const OnItPage: React.FC<{ turning: Turning; crowds: Crowded }> = ({ turning, crowds: { rounds, crowded } }) => {
  const earth = useLiveEarth(turning);
  const heading = useId();
  const change = (what: Partial<Earth>) => turning.turn({ ...turning.now(), ...what }, true);
  return (
    <div className="earth-on-it">
      <ul className="setting-rows">
        <SettingRow title="Sea ice" detail="At both poles, as summer leaves it">
          <Toggle label="Sea ice" checked={earth.seaIce} onChange={(seaIce) => change({ seaIce })} />
        </SettingRow>
        <SettingRow title="New Zealand" detail="Which a good many maps leave off">
          <Toggle label="New Zealand" checked={earth.newZealand} onChange={(newZealand) => change({ newZealand })} />
        </SettingRow>
      </ul>
      <section aria-labelledby={heading}>
        <h3 id={heading}>Yarns in a round</h3>
        <div className="earth-choices">
          <OptionCard
            className="earth-place"
            label="All the map has"
            about={!earth.two && crowded > 0 ? `Three or more in ${crowded} of ${rounds} rounds` : "Three or more in many a round"}
            chosen={!earth.two}
            onChoose={() => change({ two: false })}
          />
          <OptionCard className="earth-place" label="Two at most" about="As in Fair Isle: deserts as land, and less ice" chosen={earth.two} onChoose={() => change({ two: true })} />
        </div>
      </section>
    </div>
  );
};

export default OnItPage;
