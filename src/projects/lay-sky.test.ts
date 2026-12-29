import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withSky } from "../globe/sky/laid";
import { type Sky, keptSky, publishedSky } from "../globe/sky/which";
import { publishedEarth } from "../globe/which";
import { sweaterById } from "../library/catalogue";
import { currentEdition, forgetEditions, loadEdition } from "../library/editions";
import { decodeEdition } from "../library/editions/format";
import { loadMaps } from "../library/maps";
import { keepEdition } from "../library/editions/own";
import { backupText, parseBackup } from "./backups";
import { withOwn } from "./lay";
import { linkOf, readLink } from "./link";
import { startProject } from "./projects";
import { NotRemade, projectOf as projectFrom, remake } from "./remake";

const design = sweaterById("sky-raglan")!;
const size = design.sizes.find(({ id }) => id === "xs")!;
const colourway = design.colourways[0].id;

beforeEach(() => {
  // The site, serving the editions and the maps it has published.
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const maps = /\/maps\/(.+)\?/.exec(url);
      return maps ? new Response(readFileSync(`public/maps/${maps[1]}`)) : new Response(readFileSync(`public/editions/${url.split("/").pop()}`, "utf8"));
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  forgetEditions();
  localStorage.clear();
});

const laidWith = async (sky: Sky, bottomUp = false) =>
  withOwn(
    withSky,
    design,
    size.id,
    { down: await loadEdition(design.id, size.id), up: bottomUp ? await loadEdition(design.id, size.id, undefined, true) : undefined },
    size,
    sky,
    sky.map && (await loadMaps(design.globe!.maps, size.id)),
  );
const projectOf = (sky: Sky, edition: string, bottomUp: boolean) => {
  const from = currentEdition(design.id, size.id, bottomUp)!;
  return startProject(design.id, size.id, colourway, {}, undefined, { edition, ...(bottomUp ? { bottomUp: true as const } : {}), made: { from, steps: [{ lay: sky }] }, upTo: from });
};

describe("a jumper with a sky of its knitter's own", () => {
  it.each<[boolean, Sky]>([
    [false, keptSky({ ...publishedSky, lat: -60, lon: 172.5, faintest: 4.5, edge: 3 })],
    [true, keptSky({ ...publishedSky, lat: 27.13, lon: 167.14, tilt: 122.93, stars: "yarn", faded: true, outside: true })],
    [true, keptSky({ ...publishedSky, lon: 20, map: "sizes", seam: true, edge: 5 })],
  ])("is made again from its link, to the stitch and the bead: bottom up, %s, %o", async (bottomUp, sky) => {
    const { file, twin } = await laidWith(sky, bottomUp);
    keepEdition(file);
    if (twin) keepEdition(twin);
    const linked = readLink(linkOf(projectOf(sky, file.edition, bottomUp)))!;
    expect(linked.made?.steps).toEqual([{ lay: sky }]);
    localStorage.clear();
    forgetEditions();
    const remade = await remake(linked).done;
    expect(remade.file).toEqual(file);
    // Its stars are its own whichever way up: as many on the one as on the other, or none where they are knitted.
    const beads = [file, ...(twin ? [twin] : [])].map((one) => decodeEdition(one).stitches.filter(({ bead }) => bead).length);
    expect(new Set(beads).size).toBe(1);
    expect(beads[0] > 0).toBe(sky.stars === "beads");
  }, 30000);

  it("is embroidered or not in its link and its backup, and its pattern is the same either way", async () => {
    const plain = startProject(design.id, size.id, colourway);
    const sewn = startProject(design.id, size.id, colourway, {}, undefined, { embroidered: true });
    expect(sewn.edition).toBe(plain.edition);
    expect(readLink(linkOf(plain))).not.toHaveProperty("embroidered");
    const linked = readLink(linkOf(sewn))!;
    expect(linked.embroidered).toBe(true);
    expect(projectFrom(linked, await remake(linked).done, true).embroidered).toBe(true);
    const restored = parseBackup(backupText());
    expect(restored.map(({ embroidered }) => embroidered).sort()).toEqual([true, undefined]);
    const wrong = JSON.parse(backupText());
    wrong.projects[0].embroidered = "yes";
    expect(() => parseBackup(JSON.stringify(wrong))).toThrow();
  });

  it("is the published one, laid as it is published", async () => {
    expect((await laidWith(publishedSky)).file.edition).toBe(currentEdition(design.id, size.id));
    expect((await laidWith(publishedSky, true)).file.edition).toBe(currentEdition(design.id, size.id, true));
  }, 30000);

  it("has no Earth laid on it, nor an Earth's jumper a sky", async () => {
    const { file } = await laidWith(keptSky({ ...publishedSky, lon: 0 }));
    const project = projectOf(publishedSky, file.edition, false);
    const earths = { ...project, made: { ...project.made!, steps: [{ lay: publishedEarth }] } };
    await expect(remake(readLink(linkOf(earths))!).done).rejects.toBeInstanceOf(NotRemade);
  });

  /* What a link names is what laying a sky answers: see lay.test, which has the Earth's. */
  it("is what it was when these were written", async () => {
    const named = async (sky: Partial<Sky>, turned = false) => (await laidWith({ ...publishedSky, ...sky }, turned)).file.edition;
    expect([
      await named({ lat: 12.34, lon: 151.21, tilt: -7 }),
      await named({ stars: "yarn" }),
      await named({ faintest: 3.5 }),
      await named({ edge: 3 }),
      await named({ faded: true }),
      await named({ outside: true }),
      await named({ stars: "yarn", lon: -75 }, true),
      await named({ map: "shapes", seam: true }),
      await named({ map: "sizes", once: true }),
    ]).toEqual(["d9740a1cdd4e", "ff63edf7ba4d", "a37049115ebe", "356d8f0e872e", "a3830f6abcbc", "4ee548251b0c", "bdd7aba4ded3", "c9b2788479ab", "a9b150693e21"]);
  }, 30000);
});
