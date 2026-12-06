import { readFileSync } from "node:fs";
import { test, expect } from "playwright/test";

/*
 * A family of designs - one jumper made different ways - is offered as one:
 * a card on Home, and on the page of any of its designs a choice of each of
 * its options, each choice another of the family's designs. See
 * src/compiler/designs/families.ts and the site's Sweater.
 */
test.use({ serviceWorkers: "block" });

const editions = JSON.parse(readFileSync("src/library/editions/manifest.json", "utf8"));
const eyebrow = (page) => page.locator(".title-block .eyebrow");
const chosen = (page, option) => page.getByRole("region", { name: option, exact: true }).getByRole("button", { pressed: true });
const choose = (page, option, choice) => page.getByRole("region", { name: option, exact: true }).getByRole("button", { name: new RegExp(`^${choice}`) }).click();
/** A row of what is chosen, on the Start tab, by what it is of: read whichever tab is shown. */
const ready = (page, what) => page.locator(".ready-choices button").filter({ has: page.locator(".ready-what", { hasText: what }) });
const started = (page) => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((key) => key.startsWith("project-")))));

/** The settling, answered at once, that the sweater did not come to rest: as the refit tests have it (see refit.spec), a recalculated pattern is shown once its sweater is settled. */
const withoutSettling = (page) =>
  page.route(/settle\.worker[^/]*\.js/, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: 'self.onmessage = () => { self.postMessage({ shape: "not-settled" }); self.postMessage({ positions: new Float32Array(0), rested: false }); };',
    }));

test("Home offers each family as one card, named for the family, which opens as its first design", async ({ page }) => {
  await page.goto("");
  const cards = page.locator(".design-card");
  await expect(cards).toHaveCount(4);
  for (const [family, first] of [["Wool Week Sampler", "wool-week-strips-once-oldest"], ["Nasca Felines", "feline-raglan"]]) {
    const card = cards.filter({ hasText: family });
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute("href", `#/sweater/${first}`);
  }
  // Its designs are not cards of their own.
  for (const name of ["Each Year Once", "Thirteen Strips", "Nasca Felines,"]) await expect(cards.filter({ hasText: name })).toHaveCount(0);

  await cards.filter({ hasText: "Nasca Felines" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nasca Felines, raglan");
  await expect(eyebrow(page)).toHaveText("Sweat Shop · Nasca Felines");
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Size", exact: true }).click();
  await expect(chosen(page, "Yoke")).toContainText("Raglan");
  // A choice goes to another design in place of this one, as another size is chosen: back is back to Home.
  await choose(page, "Yoke", "Round");
  await expect(page).toHaveURL(/#\/sweater\/feline-yoke\?tab=size$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nasca Felines, round yoke");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "The designs" })).toBeVisible();
});

test("a choice of a family's option goes to the design made that way, keeping the tab, the size, the way up and the colours, and starts that one", async ({ page }) => {
  await page.goto("#/sweater/feline-raglan?size=l&tab=size");
  await expect(page.locator(".size-option.is-chosen strong")).toHaveText("L");
  await page.getByRole("button", { name: /^Bottom up/ }).click();
  await expect(page.getByRole("button", { name: /^Bottom up/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Colours", exact: true }).click();
  await page.locator(".pages-page[data-current] .colourway-option", { hasText: "Night" }).click();
  await expect(page.locator(".pages-page[data-current] .colourway-option.is-chosen")).toHaveText("Night");
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Size", exact: true }).click();

  await choose(page, "Yoke", "Round");
  await expect(page).toHaveURL(/#\/sweater\/feline-yoke\?/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nasca Felines, round yoke");
  await expect(eyebrow(page)).toHaveText("Sweat Shop · Nasca Felines");
  await expect(page.getByRole("tablist", { name: "This design" }).getByRole("tab", { selected: true })).toHaveText("Size");
  await expect(chosen(page, "Yoke")).toContainText("Round");
  await expect(page.locator(".size-option.is-chosen strong")).toHaveText("L");
  await expect(page.getByRole("button", { name: /^Bottom up/ })).toHaveAttribute("aria-pressed", "true");

  // What it is to be is one line of what is chosen, how it is made in place of what the way up is.
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Start", exact: true }).click();
  await expect(ready(page, "Construction")).toContainText("Bottom up Round yoke");
  await expect(ready(page, "Colours")).toContainText("Night");
  await page.getByRole("button", { name: "Start knitting", exact: true }).click();
  await expect(page.locator(".knitting-panel")).toContainText(/of \d+ stitches/, { timeout: 30_000 });
  expect(await started(page)).toMatchObject({ sweaterId: "feline-yoke", sizeId: "l", colourwayId: "night", bottomUp: true, edition: editions["feline-yoke"].l.up.current });
});

test("the Wool Week Sampler is made one of four ways, a round yoke or a fitted one, the sleeves their own or the body's, each one of its designs", async ({ page }) => {
  await page.goto("#/sweater/wool-week-strips-once-oldest?size=m&tab=size");
  await expect(eyebrow(page)).toHaveText("Sweat Shop · Wool Week Sampler");
  const ways = [
    { yoke: "Round", sleeves: "Their own", design: "wool-week-strips-once-oldest", name: "Each Year Once, oldest at the neck", said: "Round yoke, own sleeves" },
    { yoke: "Fitted", sleeves: "Their own", design: "wool-week-strips-once-oldest-shaped", name: "Each Year Once, shaped", said: "Fitted yoke, own sleeves" },
    { yoke: "Fitted", sleeves: "The body's", design: "wool-week-strips-lined-oldest-shaped", name: "Thirteen Strips, shaped", said: "Fitted yoke, sleeves lined up" },
    { yoke: "Round", sleeves: "The body's", design: "wool-week-strips-lined-oldest", name: "Thirteen Strips, oldest at the neck", said: "Round yoke, sleeves lined up" },
  ];
  for (const [k, way] of ways.entries()) {
    // Each a choice of one option from the last.
    if (k > 0) await choose(page, way.yoke === ways[k - 1].yoke ? "Sleeves" : "Yoke", way.yoke === ways[k - 1].yoke ? way.sleeves : way.yoke);
    await expect(page).toHaveURL(new RegExp(`#/sweater/${way.design}\\?`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(way.name);
    await expect(chosen(page, "Yoke")).toContainText(way.yoke);
    await expect(chosen(page, "Sleeves")).toContainText(way.sleeves);
    await expect(page.locator(".size-option.is-chosen strong")).toHaveText("M");
    await expect(ready(page, "Construction")).toContainText(`Top down ${way.said}`);
    // Each opens in the night journey, in step.
    await expect(ready(page, "Colours")).toContainText("Night journey, in step, gentler");
  }
});

test("a pattern recalculated for the knitter's tension is recalculated for the design another choice goes to", async ({ page }) => {
  test.setTimeout(360_000);
  await withoutSettling(page);
  await page.goto("#/sweater/feline-raglan?size=m&tab=size");
  const section = page.getByRole("region", { name: "Tension", exact: true });
  await expect(section).toContainText("32 stitches and 38 rounds to 10cm", { timeout: 30_000 });
  await section.getByRole("button", { name: "Change", exact: true }).click();
  const card = page.getByRole("dialog", { name: "Your tension" });
  await card.getByLabel("Stitches to 10cm").fill("28");
  await card.getByLabel("Rounds to 10cm").fill("34");
  await card.getByRole("button", { name: "Recalculate the pattern", exact: true }).click();
  await expect(section.locator(".size-recalculated")).toBeVisible({ timeout: 150_000 });

  await choose(page, "Yoke", "Round");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nasca Felines, round yoke");
  // The other's is worked out afresh: the raglan's is let go, and the tension is still the knitter's.
  await expect(section).toContainText("28 stitches and 34 rounds to 10cm");
  await expect(section.locator(".size-recalculated")).toBeVisible({ timeout: 150_000 });
  await expect(page.locator(".stage-badge")).toContainText("28 sts & 34 rounds");
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Start", exact: true }).click();
  await expect(page.locator(".ready-choices")).toContainText("Recalculated for yours");
  await page.getByRole("button", { name: "Start knitting", exact: true }).click();
  await expect(page.locator(".knitting-panel")).toContainText(/of \d+ stitches/, { timeout: 30_000 });
  const project = await started(page);
  expect(project).toMatchObject({ sweaterId: "feline-yoke", sizeId: "m", tension: { stitchesPer10cm: 28, roundsPer10cm: 34 }, fit: { from: editions["feline-yoke"].m.current } });
  // The knitting kept for it is the round yoke's, worked out for it.
  expect(project.edition).not.toBe(editions["feline-yoke"].m.current);
  expect(await page.evaluate((key) => localStorage.getItem(key) !== null, `edition-feline-yoke--m--${project.edition}`)).toBe(true);
});
