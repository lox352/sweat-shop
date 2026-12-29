import { describe, expect, it } from "vitest";
import { kinds, saidOf } from "../kinds";
import { rotationOf } from "../turn";
import { stars } from "./catalogue";
import { asSeen, declination, inTheSky, rightAscension, skyFront, skyPlaceAt, skyPlaces } from "./places";
import { isSky, keptSky, publishedSky } from "./which";

const placed = (id: string) => skyPlaces.find((place) => place.id === id)!;
const turnedTo = (id: string) => {
  const { lat, lon, tilt = 0 } = placed(id);
  return { ...publishedSky, lat, lon, tilt };
};
/** Where a star is on a jumper turned so: how much of it is forwards, to the wearer's left, and up. */
const onIt = (ra: number, dec: number, id: string) => {
  const m = rotationOf(turnedTo(id));
  const [a, d] = [(-ra * Math.PI) / 180, (dec * Math.PI) / 180];
  const [x, y, z] = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  return [0, 1, 2].map((k) => m[k] * x + m[3 + k] * y + m[6 + k] * z);
};

describe("where a sky is turned to", () => {
  it("is as it is said to be", () => {
    const [betelgeuse, rigel] = [[88.8, 7.4], [78.6, -8.2]] as const;
    // Orion's shoulder over his foot, and the shoulder to the left as it is looked at, which is the wearer's right.
    expect(onIt(...betelgeuse, "orion")[2]).toBeGreaterThan(onIt(...rigel, "orion")[2]);
    expect(onIt(...betelgeuse, "orion")[1]).toBeLessThan(onIt(...rigel, "orion")[1]);
    expect(onIt(...betelgeuse, "southern-orion")[2]).toBeLessThan(onIt(...rigel, "southern-orion")[2]);
    // The Pole Star over the Plough, and the Cross at the front.
    expect(onIt(37.95, 89.26, "plough")[2]).toBeGreaterThan(0.5);
    expect(onIt(187.8, -57.1, "southern-cross")[0]).toBeGreaterThan(0.99);
    // The Milky Way's heart on the chest and its pole at the neck; and the other way about.
    const [heart, pole] = [[266.405, -28.936], [192.859, 27.128]] as const;
    expect(onIt(...heart, "milky-way-round")[0]).toBeCloseTo(1, 3);
    expect(onIt(...pole, "milky-way-round")[2]).toBeCloseTo(1, 3);
    expect(onIt(...pole, "milky-way-over")[0]).toBeCloseTo(1, 3);
    expect(onIt(...heart, "milky-way-over")[2]).toBeCloseTo(1, 3);
  });

  it("is a place offered, whichever side of the stars it is seen from, or near a constellation", () => {
    for (const place of skyPlaces) {
      expect(skyPlaceAt(turnedTo(place.id))?.id).toBe(place.id);
      // As on a globe, the same at the front and the same way up.
      const seen = turnedTo(place.id);
      expect(skyPlaceAt({ ...asSeen({ ...seen, outside: true }), outside: true })?.id).toBe(place.id);
    }
    expect(skyFront({ ...publishedSky, lat: 17, lon: -66 })).toBe("near Taurus");
    expect(skyFront({ ...publishedSky, lat: 17, lon: 66, outside: true })).toBe("near Taurus");
    expect(skyFront({ ...publishedSky, lat: 90 })).toBe("near Ursa Minor");
    expect([rightAscension(publishedSky), rightAscension({ ...publishedSky, lon: 0.05 }), declination(-8.2), declination(0.4)]).toEqual(["5h 35m", "0h 00m", "−8°", "0°"]);
  });

  it("is said in a line, with what else was chosen of it", () => {
    expect(saidOf(publishedSky)).toBe("Orion at the front");
    expect(saidOf(turnedTo("southern-orion"))).toBe("Orion on his head at the front");
    expect(saidOf({ ...publishedSky, lat: 17, lon: -66, tilt: 4, stars: "yarn", map: "chest" })).toBe("Near Taurus at the front, leaning · from the chest · knitted stars");
    expect(inTheSky({ ...publishedSky, faintest: 3.5, faded: true, edge: 2, outside: true })).toEqual(["stars to magnitude 3.5", "a faded Milky Way", "as on a globe"]);
  });
});

describe("a sky as it is kept", () => {
  const mine = keptSky({ ...publishedSky, lat: 17.456, lon: -266.1, faintest: 4.0001, stars: "yarn" });
  it("is the same one however it was turned to", () => {
    expect(mine).toEqual({ ...publishedSky, lat: 17.46, lon: 93.9, faintest: 4, stars: "yarn" });
    expect(keptSky(mine)).toEqual(mine);
    expect(keptSky({ ...mine, faintest: 9 }).faintest).toBe(5.5);
    // There are none fainter to ask for.
    expect(Math.max(...stars.map(({ magnitude }) => magnitude))).toBeLessThanOrEqual(5.5);
  });
  it("is read back only where it could be kept, and is no Earth", () => {
    expect(isSky(mine)).toBe(true);
    expect(isSky({ ...mine, map: "sizes", once: true })).toBe(true);
    expect(kinds.earth.is(mine)).toBe(false);
    expect(isSky(kinds.earth.published)).toBe(false);
    for (const wrong of [{ stars: "sequins" }, { faintest: 5.6 }, { faintest: 0 }, { faintest: 4.55 }, { edge: 6 }, { edge: 1.5 }, { faded: 1 }, { outside: undefined }, { map: "globe" }, { lat: 100 }]) expect(isSky({ ...mine, ...wrong })).toBe(false);
  });
});
