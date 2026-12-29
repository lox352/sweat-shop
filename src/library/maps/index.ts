import { type Maps, readMaps } from "../../globe/maps";
import hashes from "./maps.json";

/**
 * The other ways of laying a globe on each jumper it is on, in each size (see globe/maps):
 * worked out once, by scripts/maps.mjs, and served as they are from
 * public/maps. Fetched only for a knitter who asks for one of them.
 */
/** `jumper` is the design's globe's `maps`: its yoke, and its neck where that is plain. */
const nameOf = (jumper: string, sizeId: string) => `${jumper}-${sizeId}`;

/** Where a size's are served, with what their file holds in the address: the service worker keeps it for good (see scripts/service-worker.js). */
export const mapsUrl = (jumper: string, sizeId: string): string => {
  const name = nameOf(jumper, sizeId);
  return `${import.meta.env.BASE_URL}maps/${name}.bin?${(hashes as Record<string, string>)[name]}`;
};

const toHand = new Map<string, Maps>();
const loading = new Map<string, Promise<Maps>>();
const failed = new Set<string>();

/** A size's maps, where they have been fetched. */
export const mapsToHand = (jumper: string, sizeId: string): Maps | undefined => toHand.get(nameOf(jumper, sizeId));

/** Whether they were asked for and could not be had: until askForMapsAgain, or they are asked for by loadMaps. */
export const mapsFailed = (jumper: string, sizeId: string): boolean => failed.has(nameOf(jumper, sizeId));
export const askForMapsAgain = () => failed.clear();

/** Fetch them, or have them again: rejects where they can't be had. */
export const loadMaps = (jumper: string, sizeId: string): Promise<Maps> => {
  const name = nameOf(jumper, sizeId);
  const found = toHand.get(name);
  if (found) return Promise.resolve(found);
  const asked = loading.get(name);
  if (asked) return asked;
  const fetching = (async () => {
    try {
      const response = await fetch(mapsUrl(jumper, sizeId));
      if (!response.ok) throw new Error(`the maps of ${name} are not there: ${response.status}`);
      const maps = readMaps(await response.arrayBuffer());
      toHand.set(name, maps);
      failed.delete(name);
      return maps;
    } catch (error) {
      failed.add(name);
      throw error;
    } finally {
      loading.delete(name);
    }
  })();
  loading.set(name, fetching);
  return fetching;
};
