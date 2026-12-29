import { plain } from "./plain";
import edition from "./towns.json";

/**
 * The towns a sky can be over, and what finds them by name: some sixty-seven
 * thousand, the largest first, and before them a few places that are no town.
 * They are a file of their own, fetched the first time anybody looks for one:
 * see scripts/places.mjs, which writes it.
 */
export interface Town {
  name: string;
  /** What it is in: enough to tell one Perth from another. */
  region: string;
  /** Its time zone, as Intl knows it. */
  zone: string;
  lat: number;
  lon: number;
}

export interface Towns {
  /** Those a name could mean, the likeliest first. After a comma, what they are in: "Perth, Scotland". */
  find(name: string, most?: number): Town[];
}

/** Countries by the letters they are as often called by. */
const short: Record<string, string> = { uk: "united kingdom", gb: "united kingdom", "great britain": "united kingdom", us: "united states", usa: "united states", america: "united states", uae: "united arab emirates" };

export const readTowns = (text: string): Towns => {
  const [pairs, places] = text.split("\n\n");
  const within = pairs.split("\n").map((line) => {
    const [region, zone] = line.split("\t");
    return { region, zone, plain: plain(region) };
  });
  const lines = places.trimEnd().split("\n").map((line) => line.split("\t"));
  const names = lines.map(([name]) => plain(name));
  const townAt = (i: number): Town => {
    const [name, pair, lat, lon] = lines[i];
    const { region, zone } = within[parseInt(pair, 36)];
    return { name, region, zone, lat: Number(lat) / 10, lon: Number(lon) / 10 };
  };
  /**
   * How a name can be what was asked for: it is it; it starts with it, as a
   * word and as part of one; so does a word of it; it has it anywhere; or
   * what it is in starts with it. And how much further down the list, which
   * has the largest first, a place of each is as good as put: so that after
   * the largest Hull there is, in Massachusetts, comes Kingston upon Hull, and
   * then the villages.
   */
  const weights = [1, 1.5, 4, 2, 6, 40, 100];
  const rank = (name: string, region: string, asked: string) => {
    if (name === asked) return 0;
    const at = name.indexOf(asked);
    if (at < 0) return region.startsWith(asked) ? 6 : -1;
    const whole = ` ${name} `.includes(` ${asked} `);
    if (at === 0) return whole ? 1 : 2;
    return whole ? 3 : name.includes(` ${asked}`) ? 4 : 5;
  };
  return {
    find: (name, most = 6) => {
      const [first, ...rest] = name.split(",");
      const asked = plain(first);
      if (!asked) return [];
      const inside = rest.map(plain).filter(Boolean).map((part) => short[part] ?? part);
      // As it was typed, comma and all: "Washington, D.C." is a name.
      const all = plain(name);
      const found: number[][] = weights.map(() => []);
      names.forEach((one, i) => {
        const { plain: region } = within[parseInt(lines[i][1], 36)];
        const at = inside.length && one.startsWith(all) ? 0 : inside.every((part) => region.includes(part)) ? rank(one, region, asked) : -1;
        // They come the largest first, and so each rank does.
        if (at >= 0 && found[at].length < most) found[at].push(i);
      });
      // The largest called just that, whatever its size, or as it was typed: "St Andrews" before "St. Andrews". And the rest by both.
      const typed = first.trim().toLowerCase();
      const itself = found[0].find((i) => lines[i][0].toLowerCase() === typed) ?? found[0][0];
      const others = found.flatMap((of, at) => of.filter((i) => i !== itself).map((i) => ({ i, down: i * weights[at] }))).sort((a, b) => a.down - b.down);
      return [...(itself === undefined ? [] : [itself]), ...others.map(({ i }) => i)].slice(0, most).map(townAt);
    },
  };
};

let coming: Promise<Towns> | undefined;
/** Them, fetched the first time, and again where that failed. What the file holds is in its address: the service worker keeps it for good. */
export const fetchTowns = (): Promise<Towns> =>
  (coming ??= fetch(`${import.meta.env.BASE_URL}places/towns.txt?${edition.towns}`)
    .then((response) => {
      if (!response.ok) throw new Error("no towns");
      return response.text();
    })
    .then(readTowns)
    .catch((why) => {
      coming = undefined;
      throw why;
    }));
