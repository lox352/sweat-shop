import React from "react";
import { type Sky, brightestOfAll, faintestOfAll, sameSky } from "../../../globe/sky/which";
import OptionCard from "../../components/OptionCard";
import Dial from "../Dial";
import type { Crowded } from "../OnItPage";
import { type Turning, useLive } from "../useTurning";
import "../globe.css";

/**
 * The stars: what each is made of, a bead or a stitch of white, and how many
 * of them there are. Each choice is on the jumper on the stage as soon as it
 * is made, and what it comes to is said once it is knitted, a moment later:
 * how many stars, and in how many rounds they are a third yarn.
 */
const StarsPage: React.FC<{ turning: Turning<Sky>; crowds: Crowded }> = ({ turning, crowds: { on, rounds, crowded, stars = 0 } }) => {
  const sky = useLive(turning);
  const yarn = sky.stars === "yarn";
  /** Whether what was counted is the sky in hand. */
  const counted = sameSky(sky, on as Sky);
  const change = (what: Partial<Sky>, atRest?: boolean) => turning.turn({ ...turning.now(), ...what }, atRest);
  return (
    <div className="earth-on-it sky-page">
      <div className="earth-choices">
        <OptionCard className="earth-place" label="Beads" about="Bigger for a brighter star" chosen={!yarn} onChoose={() => change({ stars: "beads" }, true)} />
        <OptionCard className="earth-place" label="White yarn" about="A stitch each, in a third yarn" chosen={yarn} onChoose={() => change({ stars: "yarn" }, true)} />
      </div>
      <Dial
        label="How faint"
        value={`To magnitude ${sky.faintest}${counted ? `: ${stars.toLocaleString("en-GB")} ${stars === 1 ? "star" : "stars"}` : ""}`}
        less={{ arrow: "left", label: "Fewer stars", end: sky.faintest <= brightestOfAll }}
        more={{ arrow: "right", label: "More stars", end: sky.faintest >= faintestOfAll }}
        onStep={(by) => change({ faintest: Math.max(brightestOfAll, Math.min(faintestOfAll, turning.now().faintest + by / 2)) })}
        onHold={turning.hold}
      />
      <p className="quiet" role="status">
        {yarn
          ? `Three yarns in ${counted ? `${crowded} of ${rounds}` : "some"} rounds. Or knit the stars like the stitches round them, and Swiss-darn them on when it is done.`
          : "Each slides onto its stitch as you come to it. The pattern says which, and how many to buy."}
      </p>
    </div>
  );
};

export default StarsPage;
