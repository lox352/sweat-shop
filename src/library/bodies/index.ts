import { type Body, readBody } from "../../body/body";
import bodies from "./bodies.json";

/**
 * Who the sweaters are worn by: sixteen people, from a child of two to a
 * chest of 146cm, each named by their chest and served as they are from
 * public/bodies. Both the files and bodies.json - each with a hash of what it
 * holds - are written by scripts/wearers.
 *
 * A size is worn by whoever is nearest the chest it is made to fit, whatever
 * the design. So two designs in one size are seen on the same person, and a
 * new design has its wearers already.
 */
const chests = Object.keys(bodies).map(Number);

/** Who wears a size, by their chest. */
export const wearerOf = ({ toFitChestCm }: { toFitChestCm: number }): number =>
  chests.reduce((best, chest) => (Math.abs(chest - toFitChestCm) < Math.abs(best - toFitChestCm) ? chest : best));

/** Where somebody is served, with what their file holds in the address: the service worker keeps it for good (see scripts/service-worker.js). */
export const bodyUrl = (chest: number): string =>
  `${import.meta.env.BASE_URL}bodies/${chest}.bin?${(bodies as Record<string, string>)[chest]}`;

/** Somebody, by their chest. Nobody, where they can't be fetched: a sweater is still worth seeing on its own. */
export const loadBody = async (chest: number): Promise<Body | undefined> => {
  try {
    const response = await fetch(bodyUrl(chest));
    return response.ok ? readBody(await response.arrayBuffer()) : undefined;
  } catch {
    return undefined;
  }
};
