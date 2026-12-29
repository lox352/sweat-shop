import React, { useCallback } from "react";
import { Yarn, earthCells } from "../../globe/earth";
import { slots } from "../../globe/lay";
import { latitude, longitude, placeAt, places } from "../../globe/places";
import type { Earth } from "../../globe/which";
import { type Palette, rgbOf, yarnFor } from "../../reading/palette";
import Globe from "./Globe";
import Turner from "./Turner";
import WhereYouAre from "./WhereYouAre";
import { type Turning, useLive } from "./useTurning";

/** What is at the front of a jumper with the Earth on it, chosen: see Turner. With the globe, where the knitter is, a tap away. */
const TurnPage: React.FC<{ turning: Turning<Earth>; palette: Palette }> = ({ turning, palette }) => {
  const earth = useLive(turning);
  // In the wool the jumper is in.
  const drawn = useCallback(
    (earth: Earth) => {
      const wool = slots.map((slot) => rgbOf(yarnFor(palette, slot).hex));
      // In two yarns a round the desert is knitted as land: see globe/dye. Where the ice is too is each round's own, and only on the jumper.
      if (earth.two) wool[Yarn.Desert] = wool[Yarn.Land];
      return { cells: earthCells(earth), wool };
    },
    [palette],
  );
  return (
    <Turner
      turning={turning}
      spin={{ value: longitude(earth.lon), arrows: (over) => (over ? ["Further west", "Further east"] : ["Further east", "Further west"]) }}
      tip={{ value: latitude(earth.lat), arrows: (over) => (over ? ["Further south", "Further north"] : ["Further north", "Further south"]) }}
      places={places}
      chosen={placeAt(earth)}
      onPlace={({ lat, lon }) => turning.turn({ ...turning.now(), lat, lon, tilt: 0 }, true)}
    >
      <Globe turning={turning} drawn={drawn} label="The Earth inside the jumper. Drag it to turn it, or use the arrow keys." />
      <WhereYouAre turning={turning} />
    </Turner>
  );
};

export default TurnPage;
