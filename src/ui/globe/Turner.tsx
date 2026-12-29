import React from "react";
import type { Globe } from "../../globe/kinds";
import type { Place } from "../../globe/places";
import OptionCard from "../components/OptionCard";
import Dial from "./Dial";
import { type Turning, useLive } from "./useTurning";
import "./globe.css";

const leaning = (tilt: number) => {
  const whole = Math.round(Math.abs(tilt));
  return whole === 0 ? "Upright" : whole === 180 ? "Upside down" : `${whole}° ${tilt > 0 ? "right" : "left"}`;
};

/** What a dial's two arrows are called: the one to the left, or down, first. */
type Arrows = readonly [string, string];

/**
 * What is at the front of a jumper with a globe on it, chosen: the globe to
 * turn; a dial for each way it turns, a degree at a time, so that a step back
 * undoes a step; and the places most knitters would start from. The jumper on
 * the stage turns with it. What the globe is, and what is said of it, are for
 * the page of each kind: TurnPage has the Earth's.
 */
const Turner = <G extends Globe, P extends Place>({ turning, children, spin, tip, places, chosen, onPlace }: {
  turning: Turning<G>;
  /** The globe, and whatever is at its edge. */
  children: React.ReactNode;
  /** What each dial says of where it is; and its arrows, `over` for a globe leaning more than half over, which they turn the other way. */
  spin: { value: string; arrows: (over: boolean) => Arrows };
  tip: { value: string; arrows: (over: boolean) => Arrows };
  places: P[];
  chosen: P | undefined;
  onPlace: (place: P) => void;
}) => {
  const globe = useLive(turning);
  // The dials' arrows move it the way they point, so leaning more than half over they step the other way.
  const over = Math.abs(globe.tilt) > 90;
  const against = (by: 1 | -1) => (over === by > 0 ? 1 : -1);
  const [left, right] = spin.arrows(over);
  const [down, up] = tip.arrows(over);
  return (
    <div className="earth-turn">
      <div className="earth-in-hand">
        <div className="globe-held">{children}</div>
        <div className="earth-dials">
          <Dial
            label="Spin"
            value={spin.value}
            less={{ arrow: "left", label: left }}
            more={{ arrow: "right", label: right }}
            onStep={(by) => turning.turn({ ...turning.now(), lon: turning.now().lon + against(by) })}
            onHold={turning.hold}
          />
          <Dial
            label="Tip"
            value={tip.value}
            less={{ arrow: "down", label: down }}
            more={{ arrow: "up", label: up }}
            onStep={(by) => turning.turn({ ...turning.now(), lat: Math.max(-90, Math.min(90, turning.now().lat + against(by))) })}
            onHold={turning.hold}
          />
          <Dial
            label="Lean"
            value={leaning(globe.tilt)}
            less={{ arrow: "against", label: "Lean to the left" }}
            more={{ arrow: "clockwise", label: "Lean to the right" }}
            onStep={(by) => turning.turn({ ...turning.now(), tilt: turning.now().tilt + by })}
            onHold={turning.hold}
          />
        </div>
      </div>
      <div className="earth-places">
        {places.map((place) => (
          <OptionCard key={place.id} className="earth-place" label={place.label} about={place.about} chosen={place === chosen} onChoose={() => onPlace(place)} />
        ))}
      </div>
    </div>
  );
};

export default Turner;
