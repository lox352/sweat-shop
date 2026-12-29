import React, { useCallback } from "react";
import { asSeen, declination, rightAscension, skyPlaceAt, skyPlaces } from "../../../globe/sky/places";
import type { Sky } from "../../../globe/sky/which";
import type { Palette } from "../../../reading/palette";
import Globe from "../Globe";
import Turner from "../Turner";
import { type Turning, useLive } from "../useTurning";
import { drawnSky } from "./drawn";

/** What is at the front of a jumper with the sky on it, chosen: see Turner. */
const SkyTurnPage: React.FC<{ turning: Turning<Sky>; palette: Palette }> = ({ turning, palette }) => {
  const sky = useLive(turning);
  const drawn = useCallback((sky: Sky) => drawnSky(palette, sky), [palette]);
  return (
    <Turner
      turning={turning}
      spin={{ value: rightAscension(sky), arrows: () => ["Spin to the left", "Spin to the right"] }}
      tip={{ value: declination(sky.lat), arrows: () => ["Tip down", "Tip up"] }}
      places={skyPlaces}
      chosen={skyPlaceAt(sky)}
      onPlace={({ lat, lon, tilt = 0 }) => {
        const now = turning.now();
        turning.turn({ ...now, ...asSeen({ lat, lon, tilt, outside: now.outside }) }, true);
      }}
    >
      <Globe turning={turning} drawn={drawn} dark label="The sky round the jumper. Drag it to turn it, or use the arrow keys." />
    </Turner>
  );
};

export default SkyTurnPage;
