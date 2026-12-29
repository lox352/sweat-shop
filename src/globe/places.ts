import type { Earth } from "./which";
import { type Laying, type MapId, isTwice, mapOf } from "./maps";
import type { Turn } from "./turn";

/** A place to have at the front: what it is called, and what comes with it. */
export interface Place extends Pick<Turn, "lat" | "lon"> {
  /** How far north is turned from straight up the jumper, where it is. */
  tilt?: number;
  id: string;
  label: string;
  about: string;
}

/** The places offered: the continents, each where most of it is on the front, the first the one a jumper is published with. */
export const places: Place[] = [
  { id: "africa", label: "Africa", about: "and Europe", lat: 0, lon: 15 },
  { id: "americas", label: "Americas", about: "North and South", lat: 0, lon: -75 },
  { id: "asia", label: "Asia", about: "and the Indies", lat: 0, lon: 100 },
  { id: "australia", label: "Australia", about: "and Japan", lat: 0, lon: 135 },
  { id: "pacific", label: "Pacific", about: "mostly sea", lat: 0, lon: -160 },
  { id: "north-pole", label: "North Pole", about: "on your chest", lat: 90, lon: 0 },
];

/** How far one bearing is from another, in degrees, the short way round. */
const between = (a: number, b: number) => Math.abs(a - b - 360 * Math.round((a - b) / 360));

/** The one of some places a globe is turned to, if any, to the degree. With a pole at the front, a lean is only the longitude by another name. */
export const frontIn = <P extends Place>(offered: P[], { lat, lon, tilt }: Turn): P | undefined =>
  offered.find((place) =>
    Math.abs(place.lat - lat) < 0.5 && (Math.abs(place.lat) === 90 ? between(lon + Math.sign(lat) * tilt, place.lon) < 0.5 : between(lon, place.lon) < 0.5 && between(tilt, place.tilt ?? 0) < 0.5),
  );
export const placeAt = (turn: Turn): Place | undefined => frontIn(places, turn);

const degrees = (value: number, [more, less]: [string, string]) => {
  const whole = Math.round(Math.abs(value));
  return whole === 0 ? "0°" : `${whole}°${value > 0 ? more : less}`;
};
export const latitude = (lat: number) => degrees(lat, ["N", "S"]);
/** Either side of 180 degrees it is neither east nor west. */
export const longitude = (lon: number) => (Math.round(Math.abs(lon)) === 180 ? "180°" : degrees(lon, ["E", "W"]));

/** What is at the middle of the front, in a word or two: a place offered, or where it is. */
export const frontOf = (turn: Turn): string => placeAt(turn)?.label ?? `${latitude(turn.lat)} ${longitude(turn.lon)}`;

/** Whether north is not straight up there, in a word or two; nothing, where it is, or where what is at the front says as much. */
export const leanOf = (turn: Turn, known = placeAt(turn) !== undefined): string | undefined => {
  const lean = Math.abs(turn.tilt);
  return lean < 0.5 || known ? undefined : lean >= 179.5 ? "upside down" : "leaning";
};

/** The ways of laying a globe on a jumper, as a card has them, and as they are said in a line. The first is how a jumper is published. */
export const layings: { map: MapId; label: string; about: string; said: string }[] = [
  { map: "shapes", label: "Shapes kept", about: "Sizes vary", said: "shapes kept" },
  { map: "sizes", label: "Sizes kept", about: "Shapes bend", said: "sizes kept" },
  { map: "chest", label: "From your chest", about: "Drawn out down the arms", said: "from the chest" },
];

/** How it is laid, in a few words: nothing, where that is as it is published. */
export const laidBy = (globe: Laying): string[] =>
  globe.map ? [[layings.find(({ map }) => map === mapOf(globe))!.said, ...(isTwice(globe) ? ["some places twice"] : []), ...(isTwice(globe) && !globe.seam ? ["folded under the arms"] : [])].join(", ")] : [];

/** What a knitter has chosen of the Earth besides which way it is turned, in a few words each: nothing, where that is as it is published. */
export const particulars = (earth: Earth): string[] => [
  ...laidBy(earth),
  ...(earth.seaIce ? [] : ["no sea ice"]),
  ...(earth.newZealand ? [] : ["no New Zealand"]),
  ...(earth.two ? ["two yarns a round"] : []),
];
