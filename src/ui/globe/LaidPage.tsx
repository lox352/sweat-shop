import React, { useId } from "react";
import { canRepeat, isTwice, mapOf } from "../../globe/maps";
import { layings } from "../../globe/places";
import OptionCard from "../components/OptionCard";
import type { Choosing } from "./useLaid";
import { type Turning, useLive } from "./useTurning";
import "./globe.css";

/**
 * How a globe is laid on the jumper: the map of it that is knitted. No
 * flat map keeps everything a globe has, and nor does one knitted in the
 * round with sleeves, so each way is said by what it keeps and what it costs.
 * Two of them can have what is by the arms on the jumper once, or on both the
 * body and a sleeve, and are asked which.
 *
 * Some want a file of the size's maps. Until it is to hand the one chosen
 * turns a ring, and the jumper stays as it was: see useLaid. What only one
 * kind of globe is asked comes after, as `children`.
 */
const LaidPage: React.FC<{ turning: Turning; choosing: Choosing; children?: React.ReactNode }> = ({ turning, choosing: { coming, failed, choose }, children }) => {
  const globe = useLive(turning);
  const heading = useId();
  const chosen = mapOf(globe);
  const twice = isTwice(globe);
  // What is on its way is what a press now is over, so that two quick ones come to the same as two slow ones.
  const next = coming && mapOf(coming);
  const over = next && canRepeat(next) ? next : chosen;
  return (
    <div className="earth-laid">
      <div className="earth-choices">
        {layings.map(({ map, label, about }) => (
          <OptionCard key={map} className="earth-place" label={label} about={about} chosen={map === chosen} coming={map === next && map !== chosen} onChoose={() => choose(map, isTwice(coming ?? globe))} />
        ))}
      </div>
      {failed && <p role="alert">{failed}</p>}
      {canRepeat(chosen) && (
        <section aria-labelledby={heading}>
          <h3 id={heading}>Places by the arms</h3>
          <div className="earth-choices">
            <OptionCard className="earth-place" label="Once" about="On the body or a sleeve" chosen={!twice} onChoose={() => choose(over, false)} />
            <OptionCard className="earth-place" label="Twice" about="On the body and a sleeve" chosen={twice} coming={next === chosen} onChoose={() => choose(over, true)} />
          </div>
        </section>
      )}
      {children}
    </div>
  );
};

export default LaidPage;
