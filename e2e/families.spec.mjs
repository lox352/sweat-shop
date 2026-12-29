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
/*
 * Another design is gone to once its knitting is here, which on a slow
 * machine is a few seconds: waited for as the knitting is elsewhere.
 */
const landing = { timeout: 30_000 };
const title = (page) => page.getByRole("heading", { level: 1 });

/** The knitting these fetch, held back until let go: the page as it is while it is on its way. */
const holding = async (page, fetched) => {
  let letGo;
  const held = new Promise((resolve) => (letGo = resolve));
  const asked = [];
  await page.route(fetched, async (route) => {
    asked.push(route.request().url());
    await held;
    await route.continue();
  });
  return { asked, letGo: () => letGo() };
};

test("Home offers each family as one card, named for the family, which opens as its first design", async ({ page }) => {
  await page.goto("");
  const cards = page.locator(".design-card");
  await expect(cards).toHaveCount(6);
  for (const [family, first] of [["Wool Week Sampler", "wool-week-strips-once-oldest"], ["Nasca Felines", "feline-raglan"], ["Whole Earth", "earth-raglan"], ["Night Sky", "sky-raglan"]]) {
    const card = cards.filter({ hasText: family });
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute("href", `#/sweater/${first}`);
  }
  // Its designs are not cards of their own.
  for (const name of ["Each Year Once", "Thirteen Strips", "Nasca Felines,", "Whole Earth,", "Night Sky,"]) await expect(cards.filter({ hasText: name })).toHaveCount(0);

  await cards.filter({ hasText: "Nasca Felines" }).click();
  await expect(title(page)).toHaveText("Nasca Felines, raglan", landing);
  await expect(eyebrow(page)).toHaveText("Sweat Shop · Nasca Felines");
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Construction", exact: true }).click();
  await expect(chosen(page, "Yoke")).toContainText("Raglan");
  // A choice goes to another design in place of this one, as another size is chosen: back is back to Home.
  await choose(page, "Yoke", "Round");
  await expect(page).toHaveURL(/#\/sweater\/feline-yoke\?tab=size$/);
  await expect(title(page)).toHaveText("Nasca Felines, round yoke", landing);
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
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Construction", exact: true }).click();

  await choose(page, "Yoke", "Round");
  await expect(page).toHaveURL(/#\/sweater\/feline-yoke\?(.+&)?tab=size(&|$)/);
  await expect(title(page)).toHaveText("Nasca Felines, round yoke", landing);
  await expect(eyebrow(page)).toHaveText("Sweat Shop · Nasca Felines");
  await expect(page.getByRole("tablist", { name: "This design" }).getByRole("tab", { selected: true })).toHaveText("Construction");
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
  // Four sweaters drawn, one after another, where there may be only the processor to draw them.
  test.setTimeout(120_000);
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
    await expect(title(page)).toHaveText(way.name, landing);
    await expect(chosen(page, "Yoke")).toContainText(way.yoke);
    await expect(chosen(page, "Sleeves")).toContainText(way.sleeves);
    await expect(page.locator(".size-option.is-chosen strong")).toHaveText("M");
    await expect(ready(page, "Construction")).toContainText(`Top down ${way.said}`);
    // Each opens in Muhu stockings.
    await expect(ready(page, "Colours")).toContainText("Muhu stockings");
  }
});

test("a choice made while another's knitting is on its way is made on that one, and nothing is started from either until it is here", async ({ page }) => {
  await page.goto("#/sweater/wool-week-strips-once-oldest?size=m&tab=size");
  await expect(title(page)).toHaveText("Each Year Once, oldest at the neck", landing);
  await expect(page.locator(".ready-start")).toBeEnabled(landing);
  const { asked, letGo } = await holding(page, /\/editions\/wool-week-strips-(once-oldest-shaped|lined-oldest-shaped|lined-oldest)--m--/);

  await choose(page, "Yoke", "Fitted");
  await expect(chosen(page, "Yoke")).toContainText("Fitted");
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  // The page is still the first's, the choice shown made, and what would start is neither.
  await expect(title(page)).toHaveText("Each Year Once, oldest at the neck");
  await expect(page.locator(".ready-start")).toBeDisabled();
  // A second choice is of the design the first went to: a fitted yoke still, and now the body's sleeves.
  await choose(page, "Sleeves", "The body's");
  await expect(chosen(page, "Sleeves")).toContainText("The body's");
  await expect(chosen(page, "Yoke")).toContainText("Fitted");
  await expect(page).toHaveURL(/#\/sweater\/wool-week-strips-lined-oldest-shaped\?(.+&)?tab=size(&|$)/);
  await expect(title(page)).toHaveText("Each Year Once, oldest at the neck");
  await expect(page.locator(".ready-start")).toBeDisabled();

  letGo();
  await expect(title(page)).toHaveText("Thirteen Strips, shaped", landing);
  await expect(chosen(page, "Yoke")).toContainText("Fitted");
  await expect(chosen(page, "Sleeves")).toContainText("The body's");
  await expect(ready(page, "Construction")).toContainText("Top down Fitted yoke, sleeves lined up");
  await expect(page.locator(".ready-start")).toBeEnabled();
  await page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name: "Start", exact: true }).click();
  await page.getByRole("button", { name: "Start knitting", exact: true }).click();
  await expect(page.locator(".knitting-panel")).toContainText(/of \d+ stitches/, landing);
  expect(await started(page)).toMatchObject({ sweaterId: "wool-week-strips-lined-oldest-shaped", sizeId: "m", edition: editions["wool-week-strips-lined-oldest-shaped"].m.current });
});

test("another size or way up is shown chosen at once, and nothing is started until its knitting is here", async ({ page }) => {
  await page.goto("#/sweater/hamefarin?size=m&tab=size");
  const badge = page.locator(".stage-badge");
  await expect(badge).toContainText(/^M ·/, landing);
  const sizes = page.locator(".size-chooser");
  const start = page.locator(".ready-start");
  const tab = (name) => page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name, exact: true }).click();
  const held = await holding(page, /\/editions\//);
  await sizes.getByRole("button", { name: /^2XL/ }).click();
  await choose(page, "Construction", "Bottom up");
  // Chosen, and the page still wholly of the size it was.
  await expect(sizes.locator("[aria-pressed=true]")).toContainText("2XL");
  await expect(chosen(page, "Construction")).toContainText("Bottom up");
  await expect(badge).toContainText(/^M ·/);
  // And the way up changed back again before it came, which is to choose nothing.
  await choose(page, "Construction", "Top down");
  await expect(chosen(page, "Construction")).toContainText("Top down");
  await choose(page, "Construction", "Bottom up");
  await tab("Start");
  await expect(start).toBeDisabled();
  await expect(page.locator(".ready-note")).toHaveText("What you've just chosen is still loading.");
  held.letGo();
  await expect(start).toBeEnabled(landing);
  await expect(badge).toContainText(/^2XL · bottom up/);
  await start.click();
  await expect(page.locator(".knitting-panel")).toBeVisible(landing);
  expect(await started(page)).toMatchObject({ sizeId: "2xl", bottomUp: true });
});

test("a pattern recalculated for the knitter's tension is recalculated for the design another choice goes to", async ({ page }) => {
  test.setTimeout(360_000);
  await page.goto("#/sweater/feline-raglan?size=m&tab=size");
  const section = page.getByRole("region", { name: "Tension", exact: true });
  await expect(section).toContainText("32 stitches and 38 rounds to 10cm", { timeout: 30_000 });
  await section.getByRole("button", { name: "Change", exact: true }).click();
  const card = page.getByRole("dialog", { name: "Your tension" });
  await card.getByLabel("Stitches to 10cm").fill("28");
  await card.getByLabel("Rounds to 10cm").fill("34");
  await card.getByRole("button", { name: "Recalculate the pattern", exact: true }).click();
  await expect(section.locator(".size-recalculated")).toBeVisible({ timeout: 150_000 });

  // Chosen twice over, as a hurried tap is, while the round yoke's knitting is on its way.
  const { asked, letGo } = await holding(page, /\/editions\/feline-yoke--m--/);
  await choose(page, "Yoke", "Round");
  await expect(chosen(page, "Yoke")).toContainText("Round");
  await choose(page, "Yoke", "Round");
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  // Meanwhile the page is the raglan's still, recalculated, and nothing is started from it.
  await expect(title(page)).toHaveText("Nasca Felines, raglan");
  await expect(section.locator(".size-recalculated")).toBeVisible();
  await expect(page.locator(".ready-start")).toBeDisabled();
  letGo();
  await expect(title(page)).toHaveText("Nasca Felines, round yoke", landing);
  // Here, the round yoke is recalculated in its turn, at the tension that is still the knitter's.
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

test("with a tension given, every other choice is recalculated behind the page, can't be made until it is, and then goes straight to its own", async ({ page }) => {
  test.setTimeout(360_000);
  const tension = "26 sts & 26 rounds";
  await page.goto("#/sweater/wool-week-strips-once-oldest?size=l&tab=size");
  const section = page.getByRole("region", { name: "Tension", exact: true });
  const recalculate = async (stitches, rounds) => {
    await section.getByRole("button", { name: "Change", exact: true }).click();
    const card = page.getByRole("dialog", { name: "Your tension" });
    await card.getByLabel("Stitches to 10cm").fill(String(stitches));
    await card.getByLabel("Rounds to 10cm").fill(String(rounds));
    await card.getByRole("button", { name: "Recalculate the pattern", exact: true }).click();
  };
  const option = (name) => page.locator(".pages-page[data-current]").getByRole("button", { name });
  await expect(section).toContainText("32 stitches and 38 rounds to 10cm", landing);
  await expect(page.locator(".is-coming")).toHaveCount(0);
  await recalculate(26, 26);
  // The one chosen first: every other waits, turning its ring, and the one chosen never does.
  await expect(option(/^Fitted/)).toBeDisabled();
  await expect(option(/^Fitted/)).toHaveAttribute("aria-busy", "true");
  await expect(option(/^4XL/)).toBeDisabled();
  await expect(option(/^Round/)).toBeEnabled();
  await expect(section.locator(".size-recalculated")).toBeVisible({ timeout: 150_000 });
  await expect(section).toContainText(/Recalculating the other choices: \d+ of 96 ready\./);

  // From here on the page is never of a pattern at any other tension: what its badge says is watched, whatever is chosen.
  await expect(page.locator(".stage-badge")).toContainText(tension);
  await page.evaluate(() => {
    window.badges = [];
    const read = () => window.badges.push(document.querySelector(".stage-badge")?.textContent ?? "");
    new MutationObserver(read).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
  const goesTo = async (name, badge, heading) => {
    await expect(option(name)).toBeEnabled({ timeout: 150_000 });
    await option(name).click();
    await expect(page.locator(".stage-badge")).toContainText(badge, landing);
    if (heading) await expect(title(page)).toHaveText(heading, landing);
    await expect(section.locator(".size-recalculated")).toBeVisible();
  };
  await goesTo(/^Bottom up/, `L · bottom up · ${tension}`);
  await goesTo(/^Fitted/, `L · bottom up · ${tension}`, "Each Year Once, shaped");
  await goesTo(/^The body's/, `L · bottom up · ${tension}`, "Thirteen Strips, shaped");
  await goesTo(/^XL/, `XL · bottom up · ${tension}`);
  await goesTo(/^Top down/, `XL · ${tension}`);
  const badges = await page.evaluate(() => window.badges);
  expect(badges.length).toBeGreaterThan(0);
  expect(badges.filter((badge) => !badge.includes(tension))).toEqual([]);

  // Another tension: the page keeps the sweater it has until that one's is ready, and nothing is started meanwhile.
  await recalculate(28, 30);
  await expect(section.getByRole("status")).toBeVisible();
  await expect(page.locator(".stage-badge")).toContainText(tension);
  await expect(page.locator(".ready-start")).toBeDisabled();
  await expect(page.locator(".stage-badge")).toContainText("28 sts & 30 rounds", { timeout: 150_000 });
  await expect(page.locator(".ready-start")).toBeEnabled();
  // Put back, the pattern is as written, and every choice there to be made.
  await section.getByRole("button", { name: "Change", exact: true }).click();
  await page.getByRole("dialog", { name: "Your tension" }).getByRole("button", { name: "Back to the pattern as written", exact: true }).click();
  await expect(page.locator(".is-coming")).toHaveCount(0);
  await expect(page.locator(".stage-badge")).not.toContainText("rounds");
});

test("a tension too few rounds for the smallest sizes rules out those sizes, and no other choice", async ({ page }) => {
  test.setTimeout(360_000);
  await page.goto("#/sweater/wool-week-strips-lined-oldest?size=k2&tab=size");
  const section = page.getByRole("region", { name: "Tension", exact: true });
  const option = (name) => page.locator(".pages-page[data-current]").getByRole("button", { name });
  await expect(section).toContainText("32 stitches and 38 rounds to 10cm", landing);
  await expect(option(/^Kids 1/)).toContainText("3–4 years");
  await section.getByRole("button", { name: "Change", exact: true }).click();
  const card = page.getByRole("dialog", { name: "Your tension" });
  await card.getByLabel("Stitches to 10cm").fill("22");
  await card.getByLabel("Rounds to 10cm").fill("30");
  await card.getByRole("button", { name: "Recalculate the pattern", exact: true }).click();
  // The size chosen is one of them: it says so, and why, and the tension stands.
  await expect(section.getByRole("alert")).toContainText("Kids 2 can't be made at that tension.", { timeout: 150_000 });
  await expect(section).toContainText("22 stitches and 30 rounds to 10cm");
  await expect(option(/^Kids 2/)).toContainText("Not at your tension");
  // The other goes the same way; every size with the rounds for it can be chosen.
  await expect(option(/^Kids 1/)).toContainText("Not at your tension", { timeout: 150_000 });
  await expect(option(/^Kids 1/)).toBeDisabled();
  await expect(option(/^Kids 3/)).toBeEnabled({ timeout: 150_000 });
  await option(/^Kids 3/).click();
  await expect(page.locator(".stage-badge")).toContainText("Kids 3 · 22 sts & 30 rounds", landing);
  await expect(section.getByRole("alert")).toHaveCount(0);
  await expect(section.locator(".size-recalculated")).toBeVisible();
  // And the pattern as written has every size again.
  await section.getByRole("button", { name: "Change", exact: true }).click();
  await page.getByRole("dialog", { name: "Your tension" }).getByRole("button", { name: "Back to the pattern as written", exact: true }).click();
  await expect(option(/^Kids 1/)).toBeEnabled();
  await expect(option(/^Kids 1/)).toContainText("3–4 years");
});

test("where the recalculating can't be fetched the page says so, and no choice is left waiting for it", async ({ page }) => {
  await page.route(/fit\.worker/, (route) => route.abort());
  await page.goto("#/sweater/wool-week-strips-once-oldest?size=l&tab=size");
  const section = page.getByRole("region", { name: "Tension", exact: true });
  await expect(section).toContainText("32 stitches and 38 rounds to 10cm", landing);
  const recalculate = async () => {
    await section.getByRole("button", { name: "Change", exact: true }).click();
    const card = page.getByRole("dialog", { name: "Your tension" });
    await card.getByLabel("Stitches to 10cm").fill("26");
    await card.getByLabel("Rounds to 10cm").fill("26");
    await card.getByRole("button", { name: "Recalculate the pattern", exact: true }).click();
  };
  await recalculate();
  await expect(section.getByRole("alert")).toContainText("Check your connection and try again", landing);
  await expect(page.locator(".is-coming")).toHaveCount(0);
  // Asked again with a connection, it is worked out.
  await page.unroute(/fit\.worker/);
  await recalculate();
  await expect(section.locator(".size-recalculated")).toBeVisible({ timeout: 150_000 });
  await expect(section.getByRole("alert")).toHaveCount(0);
});
