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

/**
 * An Earth as it is kept: turned to the nearest hundredth of a degree, the
 * longitude and the tilt from -180 up to 180, which is -180 again. What is laid on a jumper is always
 * one of these, so that it is the same laid again from what was kept.
 */
export const keptEarth = (earth: Earth): Earth => ({
  lat: hundredths(Math.max(-90, Math.min(90, earth.lat))),
  lon: within(hundredths(within(earth.lon))),
  tilt: within(hundredths(within(earth.tilt))),
  seaIce: earth.seaIce,
  newZealand: earth.newZealand,
  two: earth.two,
  ...(earth.map ? { map: earth.map } : {}),
  ...(earth.seam && earth.map && canRepeat(earth.map) ? { seam: true as const } : {}),
  ...(earth.once && earth.map === "sizes" && !earth.seam ? { once: true as const } : {}),
});

/** Whether something read back is an Earth, as it is kept. */
export const isEarth = (value: unknown): value is Earth => {
  const earth = value as Partial<Earth> | null;
  return typeof earth === "object" && earth !== null &&
    (["lat", "lon", "tilt"] as const).every((key) => {
      const degrees = earth[key];
      return typeof degrees === "number" && Math.abs(degrees) <= most[key] && hundredths(degrees) === degrees;
    }) &&
    (["seaIce", "newZealand", "two"] as const).every((key) => typeof earth[key] === "boolean") &&
    (earth.map === undefined || mapIds.includes(earth.map)) &&
    (earth.seam === undefined || (earth.seam === true && earth.map !== undefined && canRepeat(earth.map))) &&
    (earth.once === undefined || (earth.once === true && earth.map === "sizes" && earth.seam === undefined));
};

const earthKeys = ["lat", "lon", "tilt", "seaIce", "newZealand", "two", "map", "seam", "once"] as const;

/** Whether two Earths are the same one. */
export const sameEarth = (a: Earth, b: Earth): boolean => earthKeys.every((key) => a[key] === b[key]);
