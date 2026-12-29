import React from "react";
import type { Sky } from "../../../globe/sky/which";
import OptionCard from "../../components/OptionCard";
import Dial from "../Dial";
import { type Turning, useLive } from "../useTurning";
import "../globe.css";

/** How much of the Milky Way there is inside each of its outlines, from the widest in: they go by how bright it is, and most of it is faint. */
const inside = ["All of it", "About a quarter", "About a tenth", "A few patches", "Only its heart"];

/** The Milky Way: solid to one of its outlines, or faded out from its heart through all of them. */
const MilkyWayPage: React.FC<{ turning: Turning<Sky> }> = ({ turning }) => {
  const sky = useLive(turning);
  const change = (what: Partial<Sky>, atRest?: boolean) => turning.turn({ ...turning.now(), ...what }, atRest);
  return (
    <div className="earth-on-it sky-page">
      <div className="earth-choices">
        <OptionCard className="earth-place" label="Solid" about="All one colour, to its edge" chosen={!sky.faded} onChoose={() => change({ faded: false }, true)} />
        <OptionCard className="earth-place" label="Faded" about="Speckled out to nothing" chosen={sky.faded} onChoose={() => change({ faded: true }, true)} />
      </div>
      {!sky.faded && (
        <Dial
          label="How much"
          value={inside[sky.edge - 1]}
          less={{ arrow: "left", label: "Less of it", end: sky.edge >= 5 }}
          more={{ arrow: "right", label: "More of it", end: sky.edge <= 1 }}
          onStep={(by) => change({ edge: Math.max(1, Math.min(5, turning.now().edge - by)) as Sky["edge"] })}
          onHold={turning.hold}
        />
      )}
    </div>
  );
};

export default MilkyWayPage;
