/**
 * A pull request's check runs the browser tests in a job for each Playwright
 * project, listed by hand in .github/workflows/validate.yml. This fails when
 * that list and playwright.config.mjs name different projects, so that a
 * project added to one is not left untested by the other.
 */
import { readFileSync } from "node:fs";
import config from "../playwright.config.mjs";

const workflow = readFileSync(new URL("../.github/workflows/validate.yml", import.meta.url), "utf8");
const listed = workflow.match(/^\s*project: \[(.*)\]\s*$/m)?.[1].split(",").map((s) => s.trim()) ?? [];
const projects = config.projects.map((p) => p.name);
if (projects.join() !== listed.join()) {
  console.error(`playwright.config.mjs has the projects ${projects.join(", ")}, but validate.yml runs browser jobs for ${listed.join(", ") || "none"}.`);
  process.exit(1);
}
console.log(`A browser job for each project: ${listed.join(", ")}.`);
