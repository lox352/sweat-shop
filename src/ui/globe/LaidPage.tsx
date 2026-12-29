import React, { useId } from "react";
import type { Earth } from "../../globe/which";
import { hasSeam } from "../../globe/maps";
import { layings } from "../../globe/places";
import OptionCard from "../components/OptionCard";
import type { Choosing } from "./useLaid";
import { type Turning, useLiveEarth } from "./useTurning";
import "./globe.css";

/**
 * How the Earth is laid on the jumper: the map of it that is knitted. No
 * flat map keeps everything a globe has, and nor does one knitted in the
 * round with sleeves, so each way is said by what it keeps and what it costs.
 * The two that carry the map on into the sleeves come with a choice of how
 * its ends meet there.
 *
 * All but the one the jumper is published with want a file of the size's
 * maps. Until it is to hand the one chosen turns a ring, and the jumper stays
 * as it was: see useLaid.
 */
const LaidPage: React.FC<{ turning: Turning; choosing: Choosing }> = ({ turning, choosing: { coming, failed, choose } }) => {
  const earth = useLiveEarth(turning);
  const heading = useId();
  const seam = (seam: Earth["seam"]) => turning.turn({ ...turning.now(), seam }, true);
  return (
    <div className="earth-laid">
      <div className="earth-choices">
        {layings.map(({ map, label, about }) => (
          <OptionCard key={label} className="earth-place" label={label} about={about} chosen={earth.map === map} coming={!!map && coming === map} onChoose={() => choose(map)} />
        ))}
      </div>
      {failed && <p role="alert">{failed}</p>}
      {hasSeam(earth.map) && (
        <section aria-labelledby={heading}>
          <h3 id={heading}>Under the arms</h3>
          <div className="earth-choices">
            <OptionCard className="earth-place" label="Folded" about="Mirrored, with no edge" chosen={!earth.seam} onChoose={() => seam(undefined)} />
            <OptionCard className="earth-place" label="Seamed" about="The map's two ends meet" chosen={!!earth.seam} onChoose={() => seam(true)} />
          </div>
        </section>
      )}
    </div>
  );
};

export default LaidPage;
