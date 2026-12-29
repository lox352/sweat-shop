/**
 * From what the clocks said somewhere to the moment it was: by its time
 * zone's own rules, summer time and all, as the browser knows them.
 *
 * A browser knows them well since 1970. Before it, some countries have a
 * neighbour's in place of their own (Norway has Berlin's), and are an hour out
 * for a summer here and there, or for years (Iceland, until 1968), which is some 4cm round a chest.
 *
 * Twice a year a clock is no one moment. A time that came round twice, as the
 * clocks went back, is taken the first time; and one they skipped going
 * forward is carried on past the gap, as a phone does. Either is said.
 */
export interface Moment {
  /** In milliseconds, as Date has them. */
  at: number;
  /** What was made of a time that was none, or two. */
  note?: string;
}

const formats = new Map<string, Intl.DateTimeFormat>();
/** What the clocks of a zone say at a moment, as if it were UT. */
const saidAt = (at: number, zone: string): number => {
  let format = formats.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-GB-u-ca-gregory-nu-latn", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    formats.set(zone, format);
  }
  const of = Object.fromEntries(format.formatToParts(at).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(of.year, of.month - 1, of.day, of.hour, of.minute, of.second);
};

const day = 86_400_000;
const two = (n: number) => String(n).padStart(2, "0");

/** The first and last times that can be asked for: as far as a sky is worked out, and as a browser's field is told. */
export const [earliest, latest] = ["1900-01-01T00:00", "2100-12-31T23:59"];

/** The time a field has, as UT: undefined for one that is not on the calendar, or outside those. */
const readAs = (when: string): number | undefined => {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(when) || when < earliest || when > latest) return undefined;
  const wall = Date.parse(`${when}:00Z`);
  // The thirtieth of February is read by some as the second of March.
  return Number.isNaN(wall) || new Date(wall).toISOString().slice(0, 16) !== when ? undefined : wall;
};

/** When the clocks of a zone said this, written as a field has it: "1990-05-03T22:00". */
export const momentOf = (when: string, zone: string): Moment | undefined => {
  const wall = readAs(when);
  if (wall === undefined) return undefined;
  const clock = when.slice(11);
  // Every time the zone has been from UT within a day or two of it, and those of them that read back as what was asked.
  const offs = [...new Set([-2, -1, 0, 1, 2].map((days) => saidAt(wall + days * day, zone) - (wall + days * day)))];
  const times = offs.map((off) => wall - off).filter((at) => saidAt(at, zone) === wall).sort((a, b) => a - b);
  if (times.length === 1) return { at: times[0] };
  if (times.length > 1) return { at: times[0], note: `The clocks went back, and it was ${clock} twice: this is the first.` };
  const at = wall - (saidAt(wall - day, zone) - (wall - day));
  const said = new Date(saidAt(at, zone));
  // To another day, where it was a day that was skipped, at the date line.
  const onDay = said.toISOString().slice(0, 10) === when.slice(0, 10) ? "" : ` on ${said.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}`;
  return { at, note: `The clocks went forward over ${clock}: this is ${two(said.getUTCHours())}:${two(said.getUTCMinutes())}${onDay}.` };
};

/** This minute, by the clock on the wall of whoever is asking, as a field has it. */
export const now = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
};
