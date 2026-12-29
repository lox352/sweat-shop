import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Vec3, placeUnder, rotationOf } from "../turn";
import { momentOf } from "./clock";
import { overhead, skyOver } from "./over";
import { readTowns } from "./towns";
import edition from "./towns.json";

const at = (iso: string) => Date.parse(iso);
/** The right ascension and declination at the front of a jumper with this turn, or at its neck. */
const seen = (turn: ReturnType<typeof skyOver>, way: Vec3) => {
  const { lat, lon } = placeUnder(rotationOf(turn), way);
  return { ra: ((-lon % 360) + 360) % 360, dec: lat };
};
const [front, neck, left]: Vec3[] = [[1, 0, 0], [0, 0, 1], [0, 1, 0]];

describe("the sky over somebody", () => {
  it("has the sidereal time overhead", () => {
    // The Astronomical Almanac's, for Greenwich: 18h 41m 50.5s at noon UT on 1 January 2000, and Meeus's worked example, 13h 10m 46.4s.
    expect(overhead(0, at("2000-01-01T12:00Z")) / 15).toBeCloseTo(18.6974, 3);
    expect(overhead(0, at("1987-04-10T00:00Z")) / 15).toBeCloseTo(13.1796, 3);
    expect(overhead(90, at("1987-04-10T00:00Z")) / 15).toBeCloseTo(19.1796, 3);
  });

  it("is the way round they were, standing and lying down, north and south of the equator", () => {
    for (const lat of [51.5, 0, -33.9]) {
      for (let bearing = 0; bearing < 360; bearing += 45) {
        const who = { lat, lon: 18, at: at("1990-05-03T22:00Z"), bearing };
        const above = { ra: overhead(18, who.at), dec: lat };
        const standing = skyOver({ ...who, lying: false });
        const lying = skyOver({ ...who, lying: true });
        for (const [turn, way] of [[standing, neck], [lying, front]] as const) {
          expect(seen(turn, way).dec).toBeCloseTo(above.dec, 6);
          expect(seen(turn, way).ra).toBeCloseTo(above.ra, 6);
        }
        // The horizon they face, or behind their head, is the same place: due south, the pole's far side.
        const horizon = seen(standing, front);
        expect(seen(lying, neck).dec).toBeCloseTo(horizon.dec, 6);
        expect(horizon.dec).toBeCloseTo((Math.asin(Math.cos((bearing * Math.PI) / 180) * Math.cos((lat * Math.PI) / 180)) * 180) / Math.PI, 6);
      }
    }
  });

  it("is as they saw it, looking at the jumper: facing south, what rises is on the left", () => {
    const who = { lat: 51.5, lon: 0, at: at("2000-01-01T00:00Z"), bearing: 180, lying: false };
    // The east is six hours on from what is overhead, on the equator: and the wearer's right is the left of whoever looks at them.
    const east = seen(skyOver(who), [-left[0], -left[1], -left[2]] as Vec3);
    expect(east.dec).toBeCloseTo(0, 6);
    expect(east.ra).toBeCloseTo((overhead(0, who.at) + 90) % 360, 6);
  });

  it("has Orion low in the south over London at midnight as the year begins", () => {
    const { ra } = seen(skyOver({ lat: 51.5, lon: 0, at: at("2000-01-01T00:00Z"), bearing: 180, lying: false }), front);
    expect(Math.abs(ra - 84)).toBeLessThan(20);
  });
});

describe("a time by the clocks somewhere", () => {
  it("is a moment by its zone's own rules, summer and winter", () => {
    expect(momentOf("1990-05-03T22:00", "Europe/London")).toEqual({ at: at("1990-05-03T21:00Z") });
    expect(momentOf("1990-12-03T22:00", "Europe/London")).toEqual({ at: at("1990-12-03T22:00Z") });
    expect(momentOf("2024-01-01T00:00", "Asia/Kathmandu")).toEqual({ at: at("2023-12-31T18:15Z") });
  });

  it("is said to be another, where the clocks were changed over it", () => {
    expect(momentOf("2024-10-27T01:30", "Europe/London")).toEqual({ at: at("2024-10-27T00:30Z"), note: expect.stringContaining("01:30 twice") });
    expect(momentOf("2024-03-31T01:30", "Europe/London")).toEqual({ at: at("2024-03-31T01:30Z"), note: expect.stringContaining("this is 02:30") });
    // Samoa had no 30 December in 2011.
    expect(momentOf("2011-12-30T12:00", "Pacific/Apia")?.note).toBe("The clocks went forward over 12:00: this is 12:00 on 31 December.");
  });

  it("is none, where there is no such day, or it is too long ago", () => {
    for (const when of ["", "2023-02-30T10:00", "1899-12-31T23:59", "2101-01-01T00:00", "12024-01-01T00:00"]) expect(momentOf(when, "Europe/London")).toBeUndefined();
  });
});

describe("the towns", () => {
  const text = readFileSync("public/places/towns.txt", "utf8");
  const towns = readTowns(text);
  const first = (name: string) => towns.find(name)[0];

  it("are found by name, the largest first, without accents, and by what they are in", () => {
    expect(first("leeds")).toMatchObject({ name: "Leeds", zone: "Europe/London", lat: 53.8, lon: -1.5 });
    expect(first("Sao Paulo")).toMatchObject({ zone: "America/Sao_Paulo" });
    expect(first("Perth")).toMatchObject({ zone: "Australia/Perth" });
    expect(first("Perth, Scotland")).toMatchObject({ zone: "Europe/London" });
    expect(first("Perth, UK")).toMatchObject({ zone: "Europe/London" });
    for (const written of ["Washington, D.C.", "washington dc", "Washington, DC"]) expect(first(written)).toMatchObject({ name: "Washington, D.C." });
    expect(towns.find("Washington").map(({ name }) => name)).toContain("Washington, D.C.");
    expect(towns.find("Newcastle")[1]).toMatchObject({ name: "Newcastle upon Tyne" });
    expect(towns.find("Hull")[1]).toMatchObject({ name: "Kingston upon Hull" });
    expect(first("St Andrews").region).toMatch(/^Scotland/);
    expect(first("Fair Isle").lat).toBeCloseTo(59.5);
    expect(first("Point Nemo").lat).toBeCloseTo(-48.9);
    expect(towns.find("san").length).toBe(6);
    expect(towns.find("  ")).toEqual([]);
    expect(towns.find("no such town as this")).toEqual([]);
  });

  it.each([["Lodz", "Łódź"], ["Tromso", "Tromsø"], ["Diyarbakir", "Diyarbakır"], ["King’s Lynn", "King's Lynn"], ["kings lynn", "King's Lynn"], ["Stoke on Trent", "Stoke-on-Trent"], ["Saint Andrews, Scotland", "St Andrews"], ["Bury Saint Edmunds", "Bury St Edmunds"]])("are found however they are typed: %s", (typed, name) => {
    expect(first(typed)).toMatchObject({ name });
  });

  it("are in the countries of today", () => {
    for (const [town, country] of [["Tallinn", "Estonia"], ["Vienna", "Austria"], ["Budapest", "Hungary"], ["Tbilisi", "Georgia"], ["Letterkenny", "Ireland"], ["Pristina", "Kosovo"], ["Iquique", "Tarapacá Region, Chile"]]) expect(first(town).region).toBe(country);
    expect(text.split("\n\n")[0]).not.toMatch(/Empire|Soviet|Austria–Hungary/);
  });

  it("are at an address that says what is in them, for the service worker to keep", () => {
    expect(edition.towns).toBe(createHash("sha256").update(text).digest("hex").slice(0, 8));
  });

  it("each have somewhere to be, and a zone a browser knows", () => {
    const [pairs, places] = text.trimEnd().split("\n\n");
    const zones = pairs.split("\n").map((line) => line.split("\t")[1]);
    for (const zone of new Set(zones)) expect(() => new Intl.DateTimeFormat("en-GB", { timeZone: zone })).not.toThrow();
    const wrong = places.split("\n").filter((line) => {
      const [name, pair, lat, lon] = line.split("\t");
      return !name || !zones[parseInt(pair, 36)] || !(Math.abs(Number(lat)) <= 900) || !(Math.abs(Number(lon)) <= 1800);
    });
    expect(wrong).toEqual([]);
  });
});
