import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { sweaterById } from "../library/catalogue";
import { currentEdition } from "../library/editions";
import type { EditionFile } from "../library/editions/format";
import { keepEdition, ownEdition, twinOf } from "../library/editions/own";
import { backupText, parseBackup, restoreBackup } from "./backups";
import { linkOf, readLink } from "./link";
import { deleteProject, dropUnknitted, readProject, startProject, writeProject } from "./projects";
import { asWritten, projectOf } from "./remake";

afterEach(() => localStorage.clear());

const hamefarin = sweaterById("hamefarin")!;
const size = hamefarin.sizes[0];
const colourway = hamefarin.colourways[0];
const down = currentEdition("hamefarin", size.id)!;
const up = currentEdition("hamefarin", size.id, true)!;
const frozen = (edition: string): EditionFile => JSON.parse(readFileSync(`public/editions/hamefarin--${size.id}--${edition}.json`, "utf8")) as EditionFile;
const begun = () => startProject("hamefarin", size.id, colourway.id, {}, undefined, { bottomUp: true });

/** Knitting of a project's own from the bottom up, as a fit from the cast-on leaves it: the knitting, and the top down it was turned over from. */
const own = () => {
  const twin = { ...frozen(down), edition: "0a0b0c0d0e0f" };
  const published = frozen(up);
  const knitting = { ...published, edition: "0f0e0d0c0b0a", twins: { ...published.twins!, from: twin.edition } };
  keepEdition(twin);
  keepEdition(knitting);
  const fit = { tension: { stitchesPer10cm: 24, roundsPer10cm: 30 }, finished: size.finished, from: up };
  const project = writeProject({ ...begun(), edition: knitting.edition, fit });
  return { twin, knitting, fit, project };
};

describe("a jumper knitted from the bottom up", () => {
  it("is begun on its size's edition from the bottom up, and reads back so", () => {
    const project = begun();
    expect(up).not.toBe(down);
    expect(frozen(up).twins?.from).toBe(down);
    expect(project).toMatchObject({ edition: up, bottomUp: true });
    expect(readProject(project.id)).toMatchObject({ edition: up, bottomUp: true });
    // From the top down, as ever, it says nothing of it.
    expect(startProject("hamefarin", size.id, colourway.id)).not.toHaveProperty("bottomUp");
  });

  it("is not read back where it says so badly", () => {
    const project = begun();
    localStorage.setItem(project.id, JSON.stringify({ ...project, bottomUp: "yes" }));
    expect(readProject(project.id)).toBeUndefined();
  });

  it("says so in its link, and is made again that way up", () => {
    const linked = readLink(linkOf(begun()))!;
    expect(linked).toMatchObject({ edition: up, bottomUp: true });
    expect(projectOf(linked, { edition: up, last: 10 }, true)).toMatchObject({ edition: up, bottomUp: true });
    expect(asWritten(linked)).toMatchObject({ edition: up, bottomUp: true });
    // A link that says nothing of it is from the top down.
    expect(readLink(linkOf(startProject("hamefarin", size.id, colourway.id)))).not.toHaveProperty("bottomUp");
  });

  it("goes into a backup with its own knitting and the top down's it is drawn as, and comes back so", () => {
    const { twin, knitting, fit } = own();
    expect(twinOf("hamefarin", size.id, knitting.edition)).toBe(twin.edition);
    const text = backupText();
    expect(JSON.parse(text).projects[0].twin.edition).toBe(twin.edition);
    localStorage.clear();
    const [copy] = restoreBackup(parseBackup(text));
    expect(copy).toMatchObject({ bottomUp: true, edition: knitting.edition, fit });
    expect(ownEdition("hamefarin", size.id, knitting.edition)).toEqual(knitting);
    expect(ownEdition("hamefarin", size.id, twin.edition)).toEqual(twin);
    expect(JSON.parse(localStorage.getItem(copy.id)!)).not.toHaveProperty("twin");
    // One that is not the twin its knitting names is refused.
    const wrong = JSON.parse(text);
    wrong.projects[0].twin.edition = "ffffffffffff";
    expect(() => parseBackup(JSON.stringify(wrong))).toThrow();
  });

  it("keeps the top down's it is drawn as on the device while it is knitted, and lets both go with it", () => {
    const { twin, knitting, project } = own();
    dropUnknitted();
    expect(ownEdition("hamefarin", size.id, twin.edition)).toBeDefined();
    expect(ownEdition("hamefarin", size.id, knitting.edition)).toBeDefined();
    deleteProject(project.id);
    expect(ownEdition("hamefarin", size.id, twin.edition)).toBeUndefined();
    expect(ownEdition("hamefarin", size.id, knitting.edition)).toBeUndefined();
  });

  it("lets nothing go while there is a project it can't read, which a newer version of the site may have saved", () => {
    const { knitting, project } = own();
    const saved = JSON.parse(localStorage.getItem(project.id)!);
    localStorage.setItem(project.id, JSON.stringify({ ...saved, made: { from: "0123456789ab", steps: [{ later: true }] } }));
    expect(readProject(project.id)).toBeUndefined();
    dropUnknitted();
    expect(ownEdition("hamefarin", size.id, knitting.edition)).toBeDefined();
  });

  it("but for a hat's, whose site keeps its projects beside these, or one that is spoiled, lets it go as ever", () => {
    const { knitting, project } = own();
    localStorage.setItem("project-1700000000000", JSON.stringify({ version: 1, id: "project-1700000000000", hatId: "a-hat", progress: 12 }));
    localStorage.setItem("project-1700000000001", "{");
    deleteProject(project.id);
    expect(ownEdition("hamefarin", size.id, knitting.edition)).toBeUndefined();
  });
});
