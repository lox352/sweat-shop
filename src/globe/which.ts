import type { OnTheMap } from "./earth";
import { type Laying, canRepeat, mapIds } from "./maps";
import type { Turn } from "./turn";

/**
 * Which Earth is laid on a jumper: how it is turned and laid, what is on it
 * and in how many yarns. This is all of one that is kept, and all that a page needs to
 * know of one until it is drawn: the map itself, and the laying of it, are
 * lay's and laid's, which are fetched only for a design that is a globe.
 */
export interface Earth extends Turn, OnTheMap, Laying {
  /** Kept to Fair Isle's two yarns a round. */
  two: boolean;
}

/** The Earth a jumper is published with: Africa and Europe at the front, and everything on the map. */
export const publishedEarth: Earth = { lat: 0, lon: 15, tilt: 0, seaIce: true, newZealand: true, two: false };

/** The most either way of what a turn is kept as: see Turn. */
const most = { lat: 90, lon: 180, tilt: 180 } as const;
/** To a hundredth of a degree: a kilometre, and a tenth of a stitch. */
const hundredths = (degrees: number) => Math.round(degrees * 100) / 100 + 0;
const within = (degrees: number) => degrees - 360 * Math.floor((degrees + 180) / 360);

/** A turn as it is kept. */
export const keptTurn = ({ lat, lon, tilt }: Turn): Turn => ({
  lat: hundredths(Math.max(-90, Math.min(90, lat))),
  lon: within(hundredths(within(lon))),
  tilt: within(hundredths(within(tilt))),
});
/** And a way of laying a globe: what it doesn't say, it is without. */
export const keptLaying = ({ map, seam, once }: Laying): Laying => ({
  ...(map ? { map } : {}),
  ...(seam && map && canRepeat(map) ? { seam: true as const } : {}),
  ...(once && map === "sizes" && !seam ? { once: true as const } : {}),
});
/** Whether something read back is a turn and a laying, as they are kept. */
export const isLaid = (value: unknown): value is Turn & Laying => {
  const globe = value as Partial<Turn & Laying> | null;
  return typeof globe === "object" && globe !== null &&
    (["lat", "lon", "tilt"] as const).every((key) => {
      const degrees = globe[key];
      return typeof degrees === "number" && Math.abs(degrees) <= most[key] && hundredths(degrees) === degrees;
    }) &&
    (globe.map === undefined || mapIds.includes(globe.map)) &&
    (globe.seam === undefined || (globe.seam === true && globe.map !== undefined && canRepeat(globe.map))) &&
    (globe.once === undefined || (globe.once === true && globe.map === "sizes" && globe.seam === undefined));
};

/**
 * An Earth as it is kept: turned to the nearest hundredth of a degree, the
 * longitude and the tilt from -180 up to 180, which is -180 again. What is laid on a jumper is always
 * one of these, so that it is the same laid again from what was kept.
 */
export const keptEarth = (earth: Earth): Earth => ({
  ...keptTurn(earth),
  seaIce: earth.seaIce,
  newZealand: earth.newZealand,
  two: earth.two,
  ...keptLaying(earth),
});

/** Whether something read back is an Earth, as it is kept. */
export const isEarth = (value: unknown): value is Earth =>
  isLaid(value) && (["seaIce", "newZealand", "two"] as const).every((key) => typeof (value as Partial<Earth>)[key] === "boolean");

const earthKeys = ["lat", "lon", "tilt", "seaIce", "newZealand", "two", "map", "seam", "once"] as const;

/** Whether two Earths are the same one. */
export const sameEarth = (a: Earth, b: Earth): boolean => earthKeys.every((key) => a[key] === b[key]);
