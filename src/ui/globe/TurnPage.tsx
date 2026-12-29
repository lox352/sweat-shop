import React from "react";
import { latitude, longitude, placeAt, places } from "../../globe/places";
import type { Palette } from "../../reading/palette";
import OptionCard from "../components/OptionCard";
import Dial from "./Dial";
import Globe from "./Globe";
import WhereYouAre from "./WhereYouAre";
import { type Turning, useLiveEarth } from "./useTurning";
import "./globe.css";

/** A degree further the way asked, to a whole one. */
const further = (from: number, by: 1 | -1) => (by > 0 ? Math.floor(from + 1e-6) + 1 : Math.ceil(from - 1e-6) - 1);

const leaning = (tilt: number) => {
  const whole = Math.round(Math.abs(tilt));
  return whole === 0 ? "Upright" : whole === 180 ? "Upside down" : `${whole}° ${tilt > 0 ? "right" : "left"}`;
};

/**
 * What is at the front of a jumper with the Earth on it, chosen: the globe to
 * turn, with where the knitter is a tap away; a dial for each way it turns,
 * for the last few degrees; and the places most knitters would start from.
 * The jumper on the stage turns with it.
 */
const TurnPage: React.FC<{ turning: Turning; palette: Palette }> = ({ turning, palette }) => {
  const earth = useLiveEarth(turning);
  const chosen = placeAt(earth);
  // The dials' arrows move it the way they point, so leaning more than half over they step the other way.
  const over = Math.abs(earth.tilt) > 90;
  const against = (by: 1 | -1) => (over === by > 0 ? 1 : -1);
  return (
    <div className="earth-turn">
      <div className="earth-in-hand">
        <div className="globe-held">
          <Globe turning={turning} palette={palette} />
          <WhereYouAre turning={turning} />
        </div>
        <div className="earth-dials">
          <Dial
            label="Spin"
            value={longitude(earth.lon)}
            less={{ arrow: "left", label: over ? "Further west" : "Further east" }}
            more={{ arrow: "right", label: over ? "Further east" : "Further west" }}
            onStep={(by) => turning.turn({ ...turning.now(), lon: further(turning.now().lon, against(by)) })}
            onHold={turning.hold}
          />
          <Dial
            label="Tip"
            value={latitude(earth.lat)}
            less={{ arrow: "down", label: over ? "Further south" : "Further north" }}
            more={{ arrow: "up", label: over ? "Further north" : "Further south" }}
            onStep={(by) => turning.turn({ ...turning.now(), lat: Math.max(-90, Math.min(90, further(turning.now().lat, against(by)))) })}
            onHold={turning.hold}
          />
          <Dial
            label="Lean"
            value={leaning(earth.tilt)}
            less={{ arrow: "against", label: "Lean to the left" }}
            more={{ arrow: "clockwise", label: "Lean to the right" }}
            onStep={(by) => turning.turn({ ...turning.now(), tilt: further(turning.now().tilt, by) })}
            onHold={turning.hold}
          />
        </div>
      </div>
      <div className="earth-places">
        {places.map((place) => (
          <OptionCard
            key={place.id}
            className="earth-place"
            label={place.label}
            about={place.about}
            chosen={place === chosen}
            onChoose={() => turning.turn({ ...turning.now(), lat: place.lat, lon: place.lon, tilt: 0 }, true)}
          />
        ))}
      </div>
    </div>
  );
};

export default TurnPage;
