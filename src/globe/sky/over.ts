import { type Turn, type Vec3, rotationOf } from "../turn";

/**
 * The sky as it was over somebody, put on a jumper the way round they were:
 * standing, with what was overhead at the neck and the horizon they faced
 * across the chest; or lying on their back, with what was overhead on the
 * chest, and at the neck the horizon behind their head.
 *
 * What is overhead has the place's latitude for its declination, and for its
 * right ascension the sidereal time there: the US Naval Observatory's line
 * for it, good to a few seconds over a century. The stars are where they were
 * in 2000, and the pole's slow drift since, or before, is left out: about a
 * degree in seventy years, which is less than a stitch.
 */
export interface Watching {
  lat: number;
  lon: number;
  /** The moment, in milliseconds as Date has them. */
  at: number;
  /** The way they faced, or their head was, in degrees from north through east. */
  bearing: number;
  lying: boolean;
}

const D = Math.PI / 180;
const noon2000 = Date.UTC(2000, 0, 1, 12);

/** The right ascension overhead at a longitude, in degrees. */
export const overhead = (lon: number, at: number) => {
  const hours = 18.697374558 + (24.06570982441908 * (at - noon2000)) / 86_400_000;
  return (((hours * 15 + lon) % 360) + 360) % 360;
};

/** How the sky is turned, as it is seen from the Earth: see places' asSeen. */
export const skyOver = ({ lat, lon, at, bearing, lying }: Watching): Turn => {
  const [t, f, a] = [overhead(lon, at) * D, lat * D, bearing * D];
  const zenith: Vec3 = [Math.cos(f) * Math.cos(t), Math.cos(f) * Math.sin(t), Math.sin(f)];
  const north: Vec3 = [-Math.sin(f) * Math.cos(t), -Math.sin(f) * Math.sin(t), Math.cos(f)];
  const east: Vec3 = [-Math.sin(t), Math.cos(t), 0];
  const horizon = north.map((n, k) => Math.cos(a) * n + Math.sin(a) * east[k]) as Vec3;
  // Seen from the Earth, right ascension goes round the jumper the other way to longitude.
  const [front, neck] = (lying ? [zenith, horizon] : [horizon, zenith]).map(([x, y, z]): Vec3 => [x, -y, z]);
  const turn = { lat: Math.asin(Math.max(-1, Math.min(1, front[2]))) / D, lon: Math.atan2(front[1], front[0]) / D, tilt: 0 };
  // Where the neck would be with north straight up it, and so how far it has to lean to be where it is.
  const m = rotationOf(turn);
  const across = m[1] * neck[0] + m[4] * neck[1] + m[7] * neck[2];
  const up = m[2] * neck[0] + m[5] * neck[1] + m[8] * neck[2];
  return { ...turn, tilt: Math.atan2(-across, up) / D };
};
