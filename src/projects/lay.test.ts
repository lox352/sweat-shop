import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bottomUp as turnedOver } from "../compiler/engine/bottom-up";
import { fit } from "../compiler/fit";
import { type Earth, keptEarth, publishedEarth } from "../globe/which";
import { sweaterById } from "../library/catalogue";
import { currentEdition, forgetEditions, loadEdition } from "../library/editions";
import { decodeEdition } from "../library/editions/format";
import { asEdition, keepEdition } from "../library/editions/own";
import { loadMaps } from "../library/maps";
import type { FitAnswer, FitQuestion } from "../library/fit";
import { backupText, parseBackup, restoreBackup } from "./backups";
import { withEarth } from "../globe/laid";
import { withOwn } from "./lay";
import { linkOf, readLink } from "./link";
import { type Project, globeOf, isMade, madeWith, startProject } from "./projects";
import { NotRemade, remake } from "./remake";

const design = sweaterById("earth-round")!;
const size = design.sizes.find(({ id }) => id === "xs")!;
const mine: Earth = keptEarth({ ...publishedEarth, lat: -33.86882, lon: 151.20929, tilt: -7, seaIce: false });
const colourway = design.colourways[0].id;

beforeEach(() => {
  // The site, serving the editions it has published.
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const maps = /\/maps\/(.+)\?/.exec(url);
      if (maps) return new Response(readFileSync(`public/maps/${maps[1]}`));
      try {
        return new Response(readFileSync(`public/editions/${url.split("/").pop()}`, "utf8"));
      } catch {
        return new Response("", { status: 404 });
      }
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  forgetEditions();
  localStorage.clear();
});

/** A project of a knitter's own Earth on the pattern as published, as the design's page starts it. */
const begun = async (bottomUp: boolean, mine: Earth): Promise<Project> => {
  const down = await loadEdition(design.id, size.id);
  const up = bottomUp ? await loadEdition(design.id, size.id, undefined, true) : undefined;
  const { file, twin } = await withOwn(withEarth, design, size.id, { down, up }, size, mine, mine.map && (await loadMaps(design.globe!.maps, size.id)));
  keepEdition(file);
  if (twin) keepEdition(twin);
  const from = currentEdition(design.id, size.id, bottomUp)!;
  return startProject(design.id, size.id, colourway, {}, undefined, { edition: file.edition, ...(bottomUp ? { bottomUp: true as const } : {}), made: { from, steps: [{ lay: mine }] }, upTo: from });
};

describe("a jumper with an Earth of its knitter's own", () => {
  it.each([
    [false, mine],
    [true, mine],
    [true, { ...mine, map: "sizes" as const, seam: true as const }],
  ])("is made again from its link, to the stitch: bottom up, %s, %o", async (bottomUp, mine) => {
    const project = await begun(bottomUp, mine);
    const linked = readLink(linkOf(project))!;
    expect(linked.made).toEqual(project.made);
    const kept = backupText();
    localStorage.clear();
    forgetEditions();
    const remade = await remake(linked).done;
    expect(remade.edition).toBe(project.edition);
    // From the bottom up it is drawn as the same jumper from the neck down, which is its own too.
    expect(remade.twin?.edition).toBe(remade.file!.twins?.from);
    expect(!!remade.twin).toBe(bottomUp);
    // And comes back from a backup with its knitting.
    const [restored] = restoreBackup(parseBackup(kept));
    expect(globeOf(restored)).toEqual(mine);
    expect(restored.edition).toBe(project.edition);
    // But not from one that has lost it.
    const without = JSON.parse(kept);
    delete without.projects[0].knitting;
    delete without.projects[0].twin;
    expect(() => parseBackup(JSON.stringify(without))).toThrow();
  }, 30000);

  it("is made again after it was worked out for its knitter's tension", async () => {
    const tension = { stitchesPer10cm: 24, roundsPer10cm: 30 };
    const planned = fit({ design: design.id, sizeId: size.id, tension }).knitted;
    const twin = await asEdition(planned, design.id, size.id);
    const up = turnedOver(planned);
    up.twins!.from = twin.edition;
    const file = await asEdition(up, design.id, size.id);
    class Planner {
      onmessage: ((event: { data: FitAnswer }) => void) | null = null;
      onerror = null;
      terminate = () => undefined;
      postMessage(question: FitQuestion) {
        expect(question).toMatchObject({ tension, bottomUp: true });
        const fitted = { file, twin, tension, finished: size.finished, notes: [], written: "" };
        queueMicrotask(() => [{ fitted }, { done: true as const }].forEach((data) => this.onmessage?.({ data })));
      }
    }
    vi.stubGlobal("Worker", Planner);
    const laid = await withOwn(withEarth, design, size.id, { down: decodeEdition(twin), up: decodeEdition(file) }, tension, mine);
    const project = startProject(design.id, size.id, colourway, {}, undefined, { edition: laid.file.edition, bottomUp: true, tension, made: { steps: [{ fit: tension }, { lay: mine }] } });
    const remade = await remake(readLink(linkOf(project))!).done;
    expect(remade.file).toEqual(laid.file);
    expect(remade.twin).toEqual(laid.twin);
    expect(remade.fit?.tension).toEqual(tension);
  }, 30000);

  /*
   * What a link names is what laying an Earth answers: where these change,
   * so does every jumper with an Earth of its knitter's own, and none that
   * was shared or cleared from its browser can be made again.
   */
  it("is what it was when these were written", async () => {
    const [down, up] = [await loadEdition(design.id, size.id), await loadEdition(design.id, size.id, undefined, true)];
    const named = async (earth: Partial<Earth>, turned = false) =>
      (await withOwn(withEarth, design, size.id, { down, ...(turned ? { up } : {}) }, size, { ...publishedEarth, ...earth })).file.edition;
    expect([
      await named({ lat: 12.34, lon: 151.21, tilt: -7 }),
      await named({ seaIce: false }),
      await named({ newZealand: false }),
      await named({ two: true }),
      await named({ lon: -75 }, true),
    ]).toEqual(["3898ede91365", "f383f0a18586", "f3a46957aadd", "70a39c5fb98f", "2eb1365638b1"]);
    // And by each of the other maps, which are what was kept of them too: see scripts/maps.
    const maps = await loadMaps(design.globe!.maps, size.id);
    const mapped = async (earth: Partial<Earth>) => (await withOwn(withEarth, design, size.id, { down }, size, { ...publishedEarth, ...earth }, maps)).file.edition;
    expect([await mapped({ map: "shapes" }), await mapped({ map: "shapes", seam: true }), await mapped({ map: "sizes" }), await mapped({ map: "sizes", seam: true }), await mapped({ map: "chest" })]).toEqual(["cadd9be47cc4", "be5dfdef0db2", "e159eda4145a", "87a7d5c27cd7", "cc19f45d0431"]);
    // Sizes kept with each place once, which wants none of them.
    expect([await named({ map: "sizes", once: true }), await named({ map: "sizes", once: true }, true)]).toEqual(["38fccf0a55cb", "e1a39141c959"]);
  }, 30000);

  it("can't be made on a design that is no globe", async () => {
    const other = sweaterById("hamefarin")!;
    const project = startProject(other.id, other.sizes[0].id, other.colourways[0].id, {}, undefined, { edition: "0123456789ab", made: { from: currentEdition(other.id, other.sizes[0].id)!, steps: [{ lay: mine }] } });
    await expect(remake(readLink(linkOf(project))!).done).rejects.toBeInstanceOf(NotRemade);
  });
});

describe("how it was made", () => {
  it("has one Earth, the last laid", () => {
    const project = startProject(design.id, size.id, colourway);
    expect(globeOf(project)).toBeUndefined();
    const once = { ...project, made: madeWith(project, { lay: publishedEarth }) };
    expect(once.made).toEqual({ from: currentEdition(design.id, size.id), steps: [{ lay: publishedEarth }] });
    expect(madeWith(once, { lay: mine })?.steps).toEqual([{ lay: mine }]);
  });

  it("is read back only where its Earth is one that could be kept", () => {
    const made = (lay: unknown) => isMade({ from: "0123456789ab", steps: [{ lay }] });
    expect(made(mine)).toBe(true);
    for (const laid of [{ map: "chest" }, { map: "shapes" }, { map: "sizes", seam: true }, { map: "sizes", once: true }]) expect(made({ ...mine, ...laid })).toBe(true);
    for (const wrong of [{ ...mine, map: "globe" }, { ...mine, seam: true }, { ...mine, map: "chest", seam: true }, { ...mine, map: "sizes", seam: false }, { ...mine, once: true }, { ...mine, map: "shapes", once: true }, { ...mine, map: "sizes", seam: true, once: true }, null, {}, { ...mine, lat: 91 }, { ...mine, lon: "15" }, { ...mine, tilt: NaN }, { ...mine, lat: 1.23456 }, { ...mine, two: 1 }, { ...mine, seaIce: undefined }]) expect(made(wrong)).toBe(false);
  });

  it("keeps an Earth turned any way as the same one, within a hundredth of a degree", () => {
    expect(keptEarth({ ...mine, lat: 95, lon: 200.004, tilt: -190 })).toEqual({ ...mine, lat: 90, lon: -160, tilt: 170 });
    // And one kept is itself, kept again.
    const across = keptEarth({ ...mine, lon: 179.999, tilt: 180 });
    expect(across).toMatchObject({ lon: -180, tilt: -180 });
    expect(keptEarth(across)).toEqual(across);
    // A seam is under the arms of the maps that go on down them, and of no other.
    expect(keptEarth({ ...mine, map: "chest", seam: true })).toEqual({ ...mine, map: "chest" });
    expect(Object.is(keptEarth({ ...mine, lat: -0.001 }).lat, 0)).toBe(true);
  });
});
