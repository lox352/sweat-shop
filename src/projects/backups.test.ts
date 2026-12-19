import { afterEach, expect, it } from "vitest";
import { sweaters } from "../compiler/designs";
import { backupText, parseBackup, restoreBackup } from "./backups";
import { deleteProject, listProjects, startProject, writeProject } from "./projects";
import { readLog, writeLog } from "./timing/log";
afterEach(() => localStorage.clear());

const s = sweaters[0];

it("round trips without overwriting existing projects", () => {
  const p = startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  const copies = parseBackup(backupText());
  expect(copies[0].id).not.toBe(p.id);
  restoreBackup(copies);
  expect(listProjects()).toHaveLength(2);
});

it("rejects malformed and future-version backups without writes", () => {
  expect(() => parseBackup('{"format":"sweat-shop-projects","version":2,"projects":[]}')).toThrow();
  expect(() => parseBackup('{"format":"sweat-shop-projects","version":1,"projects":[{}]}')).toThrow();
  // A hat site's backup is not one of these.
  expect(() => parseBackup('{"format":"wool-week-projects","version":1,"projects":[]}')).toThrow();
  expect(listProjects()).toHaveLength(0);
});

it("rejects progress past the end of the size's knitting", () => {
  const p = startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  const text = JSON.parse(backupText());
  text.projects[0].progress = 10_000_000;
  expect(() => parseBackup(JSON.stringify(text))).toThrow("invalid progress");
  expect(listProjects()).toEqual([p]);
});

it("carries each piece's place with a project, and lets go of places it can't read, keeping the project", () => {
  const p = startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  writeProject({ ...p, progress: 450, pieces: [300, 450, 479] });
  const [copy] = restoreBackup(parseBackup(backupText()));
  expect(copy).toMatchObject({ progress: 450, pieces: [300, 450, 479] });
  const broken = JSON.parse(backupText());
  broken.projects[0].pieces = [300, "450"];
  const [kept] = parseBackup(JSON.stringify(broken));
  expect(kept).toMatchObject({ progress: 450 });
  expect(kept).not.toHaveProperty("pieces");
});

it("carries each project's knitting times with it, and refuses a broken log", () => {
  const p = startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  writeLog(p.id, [[1_790_000_000, 0, 10], [40, 12]]);
  const [copy] = restoreBackup(parseBackup(backupText()));
  expect(readLog(copy.id)).toEqual([[1_790_000_000, 0, 10], [40, 12]]);
  expect(JSON.parse(localStorage.getItem(copy.id)!).timeLog).toBeUndefined();
  const broken = JSON.parse(backupText());
  broken.projects[0].timeLog = [[1, 0, 99]];
  expect(() => parseBackup(JSON.stringify(broken))).toThrow("knitting times");
});

it("forgets a project's knitting times when the project is deleted", () => {
  const p = startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  writeLog(p.id, [[1_790_000_000, 12]]);
  deleteProject(p.id);
  expect(readLog(p.id)).toEqual([]);
});

it("carries a project's trim with it, and refuses one that is not a string", () => {
  const sampler = sweaters.find((x) => x.trim)!;
  startProject(sampler.id, "m", sampler.colourways[0].id, {}, "jamieson-s-of-shetland-spindrift-104");
  const [copy] = restoreBackup(parseBackup(backupText()));
  expect(copy.trim).toBe("jamieson-s-of-shetland-spindrift-104");
  const broken = JSON.parse(backupText());
  broken.projects[0].trim = 104;
  expect(() => parseBackup(JSON.stringify(broken))).toThrow();
});

it("keeps the edition of the knitting each project knits, and refuses one that is no edition's name", () => {
  const p = startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  expect(p.edition).toBeTruthy();
  const [copy] = restoreBackup(parseBackup(backupText()));
  expect(copy.edition).toBe(p.edition);
  const text = JSON.parse(backupText());
  text.projects[0].edition = "../../index";
  expect(() => parseBackup(JSON.stringify(text))).toThrow();
  // A backup made before editions has none, and its projects knit the first.
  delete text.projects[0].edition;
  expect(parseBackup(JSON.stringify(text))[0].edition).toBeUndefined();
});

it("does not hold a project on an edition its size has moved on from to the size's length now", () => {
  startProject(s.id, s.sizes[0].id, s.colourways[0].id);
  const text = JSON.parse(backupText());
  // Finished, on an older edition a few stitches longer than the size is now.
  text.projects[0].edition = "0123456789ab";
  text.projects[0].progress = 10_000_000;
  expect(parseBackup(JSON.stringify(text))[0]).toMatchObject({ edition: "0123456789ab", progress: 10_000_000 });
});

it("carries a fitted project's own knitting with it, and refuses a fit that comes without", async () => {
  const { readFileSync } = await import("node:fs");
  const { currentEdition } = await import("../library/editions");
  const { keepEdition, ownEdition } = await import("../library/editions/own");
  const { writeProject } = await import("./projects");
  const size = s.sizes[0];
  const published = currentEdition(s.id, size.id)!;
  const knitting = { ...JSON.parse(readFileSync(`public/editions/${s.id}--${size.id}--${published}.json`, "utf8")), edition: "0a0b0c0d0e0f" };
  keepEdition(knitting);
  const fit = { tension: { stitchesPer10cm: 24, roundsPer10cm: 30 }, finished: size.finished, round: 40, from: published };
  writeProject({ ...startProject(s.id, size.id, s.colourways[0].id), edition: "0a0b0c0d0e0f", fit });
  const text = backupText();
  localStorage.clear();
  const [copy] = restoreBackup(parseBackup(text));
  expect(copy.fit).toEqual(fit);
  expect(copy.edition).toBe("0a0b0c0d0e0f");
  expect(ownEdition(s.id, size.id, "0a0b0c0d0e0f")).toEqual(knitting);
  expect(JSON.parse(localStorage.getItem(copy.id)!).knitting).toBeUndefined();
  // Deleted, its knitting goes with it.
  deleteProject(copy.id);
  expect(ownEdition(s.id, size.id, "0a0b0c0d0e0f")).toBeUndefined();

  const without = JSON.parse(text);
  delete without.projects[0].knitting;
  expect(() => parseBackup(JSON.stringify(without))).toThrow();
  const another = JSON.parse(text);
  another.projects[0].knitting.edition = "ffffffffffff";
  expect(() => parseBackup(JSON.stringify(another))).toThrow();
});

it("carries how a project's own knitting was made, so a restored jumper's link still makes it again; and refuses one that does not read", async () => {
  const { readFileSync } = await import("node:fs");
  const { currentEdition } = await import("../library/editions");
  const { keepEdition } = await import("../library/editions/own");
  const { writeProject } = await import("./projects");
  const { linkOf, readLink } = await import("./link");
  const size = s.sizes[0];
  const published = currentEdition(s.id, size.id)!;
  keepEdition({ ...JSON.parse(readFileSync(`public/editions/${s.id}--${size.id}--${published}.json`, "utf8")), edition: "0a0b0c0d0e0f" });
  const tension = { stitchesPer10cm: 24, roundsPer10cm: 30 };
  const made = { from: published, steps: [{ join: "ba9876543210", round: 12 }, { fit: tension, round: 40, option: "every" }] };
  writeProject({ ...startProject(s.id, size.id, s.colourways[0].id), edition: "0a0b0c0d0e0f", fit: { tension, finished: size.finished, round: 40 }, made });
  const text = backupText();
  localStorage.clear();
  const [copy] = restoreBackup(parseBackup(text));
  expect(copy.made).toEqual(made);
  expect(readLink(linkOf(copy))).toMatchObject({ id: copy.id, edition: "0a0b0c0d0e0f", made });

  for (const bad of [{ steps: [] }, { steps: [{ fit: { stitchesPer10cm: 1, roundsPer10cm: 30 } }] }, { from: "not hex", steps: [{ fit: tension }] }, { steps: [{ join: published, round: 0 }] }, "made"]) {
    const broken = JSON.parse(text);
    broken.projects[0].made = bad;
    expect(() => parseBackup(JSON.stringify(broken)), JSON.stringify(bad)).toThrow();
  }
});
