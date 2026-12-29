/*
 * The towns a sky can be over, for the Night Sky's page of them: see
 * src/globe/sky/towns.ts, which reads what this writes.
 *
 *   npm run places -- <a checkout of jumpers-which-look-like-space>
 *
 * They are that site's: some sixty-seven thousand towns from Wikidata, the
 * largest first, and before them its own few that are not towns - the poles,
 * the oceans, the peaks. Each has its time zone worked out here, from the
 * boundaries the site fetches to do it in the browser (geo-tz, which is
 * installed there and not here). Its boundaries are OpenStreetMap's, which is
 * said on the page, and in public/licences/towns.txt.
 *
 * What each is in is as Wikidata has it, which for some is a country that is
 * no more: those are put right by the country the rest of its zone is in.
 *
 * A place is to a tenth of a degree, which is a fraction of a stitch.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { plain } from "../src/globe/sky/plain.ts";

const site = process.argv[2];
if (!site) throw new Error("Which checkout of jumpers-which-look-like-space? npm run places -- <its folder>");
const { find } = createRequire(resolve(site, "package.json"))("geo-tz/all");
const read = (name) => readFileSync(join(site, "src/data", name), "utf8");

const { regions, places } = JSON.parse(read("gazetteer.json"));
const zoned = (place) => ({ ...place, zone: find(place.lat, place.lon)[0] });
/** Left out, of a list that is for nights to be remembered gladly: the camps, and the villages that are listed under Mandatory Palestine and are there no longer. */
const camp = /(?:concentration|internment|work|labou?r|extermination|death|prison) camp/i;
const near = (a, b) => Math.abs(a.lat - b.lat) < 0.5 && Math.abs(a.lon - b.lon) < 0.5;
const whole = places
  .filter(([name, region]) => !camp.test(name) && !/Mandatory/.test(regions[region]))
  // Two that are there again: Iquique as Peru's, which it was until 1883, and a county of Washington by a name of its own.
  .filter(([name, region]) => !(name === "Iquique" && regions[region] === "Peru") && !name.startsWith("Malo akuluakulu"))
  .map(([name, region, lat, lon]) => zoned({ name, region: regions[region], lat, lon }));
// Some are written with all they are in, "Sydney, New South Wales, Australia": the name of those is the first of it, and none is wanted twice.
const long = ({ name }) => name.split(", ").length > 2;
const towns = whole
  .map((town) => (long(town) ? { ...town, name: town.name.split(", ")[0] } : town))
  .filter((town, i) => !long(whole[i]) || !whole.some((other) => other.name === town.name && near(other, town)));
const named = new Map();
for (const town of towns) named.set(plain(town.name), [...(named.get(plain(town.name)) ?? []), town]);
/** Where knitters look for that is no town: this site's own. */
const ours = [["Shetland", 60.3, -1.3], ["Fair Isle", 59.5, -1.6], ["Orkney", 59, -3]].map(([name, lat, lon]) => ({ name, region: "Scotland, United Kingdom", lat, lon }));
const others = [...ours, ...[...read("places.ts").matchAll(/\{ name: "([^"]+)", region: "([^"]+)", latitude: (-?[\d.]+), longitude: (-?[\d.]+) \}/g)]
  .map(([, name, region, lat, lon]) => ({ name, region, lat: Number(lat), lon: Number(lon) }))]
  .filter((place) => ![place.name, `${place.name} City`].some((name) => (named.get(plain(name)) ?? []).some((town) => near(town, place))))
  .map(zoned);

const countries = new Set(["Turkey", "Congo", "DR Congo"]);
for (const style of ["long", "short"]) {
  const names = new Intl.DisplayNames("en", { type: "region", style, fallback: "none" });
  for (let i = 0; i < 26 * 26; i++) {
    const name = names.of(String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26)));
    if (name) countries.add(name);
  }
}
/** The country most of each zone's towns are in. */
const mostly = new Map();
for (const { region, zone } of towns) {
  const country = region.split(", ").pop();
  if (!countries.has(country)) continue;
  const count = mostly.get(zone) ?? new Map();
  mostly.set(zone, count.set(country, (count.get(country) ?? 0) + 1));
}
for (const [zone, count] of mostly) mostly.set(zone, [...count].sort((a, b) => b[1] - a[1])[0][0]);
/** States that are no more. */
const gone = /West Germany|East Germany|Grand Duchy|First Republic|Empire|dynasty|Soviet|Hetmanate|(?<!United )Kingdom$|^Kingdom of|Crown of|Austria–Hungary|occupation zone|British (?:rule|Hong Kong)|Mandatory|Confedera|Carthage|Goguryeo|Urartu|Prussia|Polish People's|Republic of (?:Venice|China|Artsakh)|Portuguese Macau|Dutch East|Belgian Congo|South Vietnam|Sultanate|Mallabhum/;
/** Countries that are no part of another, where one is said to be: Letterkenny is not in "United Kingdom, Ireland". */
const whollyOwn = new Set(["Russia", "United Kingdom", "Serbia", "Denmark", "Philippines", "Poland", "Netherlands", "Spain", "Iran", "Venezuela"]);
/** Countries whose edges are a question, and which are left as they are said. */
const asked = new Set(["Israel", "Palestinian Territories", "Palestine", "Syria", "Morocco", "Western Sahara", "Vatican City", "China"]);
/** Called by themselves, and not by the country the most of their zone is in. */
const ofTheirOwn = { "Asia/Hong_Kong": "Hong Kong", "Asia/Macau": "Macau" };
/** What are said by themselves: seas, and places whose country is a question this is not the place to answer. */
const alone = /Ocean|Atlantic|^Arctic|^North Africa|Nepal|Somali|Northern Cyprus|Abkhazia|Ossetia|Palestin|Gaza|West Bank|Israeli-/;
/** What a place is in, as it is today. */
const isIn = ({ region, zone }) => {
  const now = mostly.get(zone);
  const parts = region.split(", ").filter((part, i, all) => all.indexOf(part) === i);
  const last = parts[parts.length - 1];
  if (zone === "Europe/Simferopol") return "Crimea";
  if (!now || (alone.test(last) && !gone.test(last))) return region;
  if (gone.test(last)) return ofTheirOwn[zone] ?? now;
  if (parts.some((part) => part.startsWith("Kosovo"))) return "Kosovo";
  if (!countries.has(last)) return [...parts.filter((part) => part !== now && !gone.test(part)), now].join(", ");
  // Listed under what it was part of once, as Tallinn is under Russia; or the other way about.
  if (now !== last && !asked.has(last) && (["Russia", "Serbia"].includes(last) || parts.includes(now))) return now;
  return parts.filter((part) => part === last || (!whollyOwn.has(part) && !gone.test(part))).join(", ");
};

// A region and a time zone go together so often that they are written once, as a pair, and a place has the pair's number.
const pairs = new Map();
const lines = [...others, ...towns].map((place) => {
  const { name, zone, lat, lon } = place;
  const region = isIn(place);
  if (/[\t\n]/.test(name + region)) throw new Error(`${name} has a tab or a line end in it`);
  const pair = `${region}\t${zone}`;
  if (!pairs.has(pair)) pairs.set(pair, pairs.size);
  return [name, pairs.get(pair).toString(36), Math.round(lat * 10), Math.round(lon * 10)].join("\t");
});
mkdirSync("public/places", { recursive: true });
const text = `${[...pairs.keys()].join("\n")}\n\n${lines.join("\n")}\n`;
writeFileSync("public/places/towns.txt", text);
// For its address: it is kept for good by whoever has fetched it, and another is another file.
writeFileSync("src/globe/sky/towns.json", `${JSON.stringify({ towns: createHash("sha256").update(text).digest("hex").slice(0, 8) })}\n`);
console.log(`${lines.length} places, ${others.length} of them no town, in ${pairs.size} regions and zones`);
