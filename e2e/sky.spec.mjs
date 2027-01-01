import { test, expect } from "playwright/test";

/*
 * The Night Sky is turned on a tab of its own, as the Earth is (see
 * earth.spec, which has what they share), and a jumper started with another
 * sky knits that one, its beads and all.
 */
test.use({ serviceWorkers: "block" });

const landing = { timeout: 30_000 };
const tab = (page, name) => page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name, exact: true });
/** Another of the tab's pages, by its dot. */
const turnTo = (page, name) => page.getByRole("tablist", { name: "Sky: its pages" }).getByRole("tab", { name, exact: true }).click();
const dial = (page, name) => page.getByRole("group", { name });
const reading = (page, name) => dial(page, name).locator("output");
const badge = (page) => page.locator(".stage-badge");
const started = (page) => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((key) => key.startsWith("project-")))));

const open = async (page, query = "?tab=sky&size=xs") => {
  await page.goto(`#/sweater/sky-raglan${query}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Night Sky, raglan", landing);
};

test("the sky is turned by its globe, its dials and a place, and is said by the constellation nearest", async ({ page }) => {
  await open(page);
  await expect(reading(page, "Spin")).toHaveText("5h 35m", landing);
  await expect(page.getByRole("button", { name: /^Orion(?!,)/ })).toHaveAttribute("aria-pressed", "true");
  const globe = page.getByRole("application", { name: /^The sky round the jumper/ });
  const { x, y, width } = await globe.boundingBox();
  await page.mouse.move(x + width / 2, y + width / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.8, y + width * 0.55, { steps: 8 });
  await page.mouse.up();
  // Dragged to the right, along its equator and no further up, what was to the left of him is at the front: later in right ascension, as the sky is seen.
  await expect(reading(page, "Spin")).toHaveText(/^[67]h \d\dm$/);
  await expect(reading(page, "Tip")).toHaveText("0°");
  await expect(badge(page)).toHaveText(/^XS · Near .+ · Deep space$/);

  await page.getByRole("button", { name: /^Southern Cross/ }).click();
  await expect(badge(page)).toHaveText("XS · The Southern Cross · Deep space");
  await expect(reading(page, "Tip")).toHaveText("−60°");
  await page.getByRole("button", { name: /^Milky Way round/ }).click();
  await expect(reading(page, "Lean")).toHaveText("59° left");
  await expect(page.getByRole("button", { name: /^Milky Way round/ })).toHaveAttribute("aria-pressed", "true");
  // A step back undoes a step, though it is not at a whole degree.
  const round = page.getByRole("button", { name: /^Milky Way round/ });
  await page.getByRole("button", { name: "Tip up" }).click();
  await expect(round).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Tip down" }).click();
  await expect(round).toHaveAttribute("aria-pressed", "true");
});

test("a jumper started with a sky of its own keeps it, and is made again from its link", async ({ page, browser }) => {
  await open(page);
  await page.getByRole("button", { name: /^The Plough/ }).click();
  await turnTo(page, "How it's laid");
  await page.getByRole("button", { name: /^From your chest/ }).click();
  await expect(page.getByRole("button", { name: /^From your chest/ })).toHaveAttribute("aria-pressed", "true", landing);
  await tab(page, "Start").click();
  await expect(page.getByRole("button", { name: /^Sky/ })).toContainText("The Plough");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  const { id, made, edition } = await started(page);
  expect(made.steps[0].lay).toMatchObject({ lat: 55, lon: 177, stars: "beads", map: "chest" });
  await page.goto(`#/project/${id.replace("project-", "")}`);
  await expect(page.locator(".jumper-kept")).toContainText("The Plough at the front · from the chest", landing);
  await expect(page).toHaveURL(/jumper=/);

  const elsewhere = await browser.newPage({ serviceWorkers: "block", viewport: page.viewportSize() });
  await elsewhere.goto(page.url());
  await expect(elsewhere.getByText("with a sky of its knitter's own")).toBeVisible(landing);
  await elsewhere.getByRole("button", { name: "Start knitting it", exact: true }).click();
  // The same knitting, by its name, which is a hash of it.
  await expect(elsewhere.locator(".pages-page[data-current]")).toContainText("Where you are", landing);
  expect((await started(elsewhere)).edition).toBe(edition);
  await elsewhere.close();
});

test("its stars are beads or white yarn, as many as are wanted, and the Milky Way is solid or faded", async ({ page }) => {
  await open(page);
  await turnTo(page, "Stars");
  const said = page.locator(".sky-page").filter({ has: page.getByRole("button", { name: /^Beads/ }) });
  const stars = async () => Number(((await reading(page, "How faint").textContent()).split(": ")[1] ?? "").replace(/\D/g, ""));
  await expect(page.getByRole("button", { name: /^Beads/ })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(stars, landing).toBeGreaterThan(1000);
  const published = await stars();
  await page.getByRole("button", { name: /^White yarn/ }).click();
  await expect(said).toContainText(/Three yarns in [1-9]\d* of \d+ rounds/, landing);
  await page.getByRole("button", { name: "Fewer stars" }).click();
  await page.getByRole("button", { name: "Fewer stars" }).click();
  await expect(reading(page, "How faint")).toHaveText(/^To magnitude 4: /, landing);
  await expect.poll(stars, landing).toBeLessThan(published / 2);

  await turnTo(page, "The Milky Way");
  // All of it is as far as it goes that way.
  await expect(page.getByRole("button", { name: "More of it" })).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Less of it" }).click();
  await expect(reading(page, "How much")).toHaveText("About a quarter");
  await page.getByRole("button", { name: /^Faded/ }).click();
  await expect(dial(page, "How much")).toBeHidden();
  // From outside, the same stars are at the front.
  await turnTo(page, "How it's laid");
  await page.getByRole("button", { name: /^Outside/ }).click();
  await turnTo(page, "What's at the front");
  await expect(page.getByRole("button", { name: /^Orion(?!,)/ })).toHaveAttribute("aria-pressed", "true");
  await expect(reading(page, "Spin")).toHaveText("5h 35m");

  await tab(page, "Start").click();
  await expect(page.getByRole("button", { name: /^Sky/ })).toContainText("knitted stars, stars to magnitude 4, a faded Milky Way, as on a globe");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  expect((await started(page)).made.steps[0].lay).toMatchObject({ lon: 83.8, stars: "yarn", faintest: 4, faded: true, outside: true });
});

test("the way back from Start is to where it was chosen, and the white is asked for only while there are stars or lines in it", async ({ page }) => {
  await open(page);
  await turnTo(page, "Constellations");
  await page.getByRole("button", { name: /^Stars alone/ }).click();
  await turnTo(page, "Stars");
  await page.getByRole("button", { name: /^White yarn/ }).click();
  await tab(page, "Start").click();
  const colours = page.getByRole("button", { name: /^Colours/ });
  await expect(colours).toContainText("3 shades", landing);
  await expect(colours).not.toContainText("beads");
  // Changed for another, it is the knitter's own.
  await tab(page, "Colours").click();
  await page.locator(".pages-foot").getByRole("button", { name: /^Change wool/ }).click();
  const shades = page.getByRole("dialog", { name: "Customise the colours" });
  await page.getByRole("group", { name: "Your wools" }).getByRole("button", { name: /^White/ }).click();
  await shades.locator(".shade-card").getByRole("button", { name: "Poppy 524", exact: true }).click();
  await shades.getByRole("button", { name: "Done", exact: true }).click();
  await tab(page, "Start").click();
  await expect(colours).toContainText("Your own, from Deep space 3 shades");
  await page.getByRole("button", { name: /^Sky/ }).click();
  await expect(page.getByRole("tablist", { name: "Sky: its pages" }).getByRole("tab", { name: "Stars" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: /^Beads/ }).click();
  await tab(page, "Start").click();
  await expect(colours).toContainText(/^ColoursDeep space 2 shades, \d+ balls, [\d,]+ beads/, landing);
  // With nothing else chosen of it, to where the lines were left off; and with them on, the white again, as it was changed.
  const sky = page.getByRole("button", { name: /^Sky/ });
  await expect(sky).toContainText("no embroidery");
  await sky.click();
  await expect(page.getByRole("tablist", { name: "Sky: its pages" }).getByRole("tab", { name: "Constellations" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: /^Embroidered/ }).click();
  await tab(page, "Start").click();
  await expect(colours).toContainText("Your own, from Deep space 3 shades", landing);
  await expect(sky).not.toContainText("embroidery");
});

test("its constellations are embroidered unless they are not wanted, once it is knitted, and that can be changed on the jumper's own page", async ({ page }) => {
  await open(page);
  await turnTo(page, "Constellations");
  await expect(page.getByRole("button", { name: /^Embroidered/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sky-page").last()).toContainText(/\d+ lines of \d+ constellations, in about \d+m of White/, landing);
  await tab(page, "Start").click();
  await expect(page.getByRole("button", { name: /^Colours/ })).toContainText("3 shades");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  const { id, embroidered, made } = await started(page);
  expect(embroidered).toBe(true);
  // No part of its pattern, which is the published one.
  expect(made).toBeUndefined();
  await page.goto(`#/project/${id.replace("project-", "")}`);
  await page.getByRole("tab", { name: "This jumper", exact: true }).click();
  const sewn = page.locator(".jumper-sewn");
  await expect(sewn).toContainText(/lines of chain stitch, star to star, in about \d+m of White/, landing);
  await sewn.getByRole("switch").click();
  await expect.poll(async () => (await started(page)).embroidered).toBeUndefined();
  await expect(sewn).toContainText("once it is knitted");
});

test("the white its constellations are sewn in can be changed, though the wools were up before the lines were worked out", async ({ page }) => {
  await open(page);
  await tab(page, "Start").click();
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  const { id } = await started(page);
  // What works them out is held up until the wools are.
  let come;
  const held = new Promise((resolve) => (come = resolve));
  await page.route(/\/assets\/laying-/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("about:blank");
  await page.goto(`#/project/${id.replace("project-", "")}`);
  await page.getByRole("tab", { name: "Wool", exact: true }).click();
  await page.locator(".pages-foot").getByRole("button", { name: /^Change wool/ }).click();
  const wools = page.getByRole("group", { name: "Your wools" }).getByRole("button");
  await expect(wools).toHaveCount(2);
  come();
  await expect(wools).toHaveCount(3, landing);
  await wools.filter({ has: page.locator("xpath=self::*[starts-with(@aria-label, 'White')]") }).click();
  await expect(page.locator(".shades-yarn strong")).toHaveText("White 304");
});

test("the sky can be the one over a town on a night, standing or lying down, and is still there after a look elsewhere", async ({ page }) => {
  await open(page);
  await turnTo(page, "Over a place, at a time");
  const where = page.getByRole("combobox", { name: "Over" });
  // A tap, which waits for the page to have come to a stop.
  await where.click();
  await where.fill("Perth, scot");
  const found = page.getByRole("listbox", { name: "Towns" }).getByRole("option");
  await expect(found.first()).toContainText("Scotland", landing);
  await found.first().click();
  await expect(where).toHaveValue(/^Perth, .*Scotland/);
  // Midnight as 2000 began, facing south.
  await page.getByLabel("When").fill("2000-01-01T00:00");
  const said = page.locator(".sky-over [role=status]");
  await expect(said).toContainText("On your chest, the horizon to the south: near ");
  await page.getByRole("button", { name: /^Lying down/ }).click();
  await expect(said).toContainText("On your chest, what was overhead: near Camelopardalis.");
  await expect(badge(page)).toContainText("Near Camelopardalis");
  // A time the clocks went over.
  await page.getByLabel("When").fill("2024-03-31T01:30");
  await expect(said).toContainText("The clocks went forward over 01:30: this is 02:30.");

  // Turned by hand it is another, with a way back, though another tab has been looked at since.
  const [near] = (await said.textContent()).match(/near [^.]+/);
  await turnTo(page, "What's at the front");
  await page.getByRole("button", { name: /^Southern Cross/ }).click();
  await expect(badge(page)).toContainText("The Southern Cross");
  await tab(page, "Colours").click();
  await tab(page, "Sky").click();
  await turnTo(page, "Over a place, at a time");
  await expect(where).toHaveValue(/^Perth, /);
  await page.getByRole("button", { name: "Turn it back to this sky" }).click();
  await expect(said).toContainText(near);
  await expect(badge(page)).toContainText(near.replace("near", "Near"));
});

test("a town is looked for with the keys, or with a phone's keyboard put away, and faces the sun's side until it is said", async ({ page }) => {
  await open(page);
  await turnTo(page, "Over a place, at a time");
  const where = page.getByRole("combobox", { name: "Over" });
  await where.click();
  await where.fill("san");
  const found = page.getByRole("listbox", { name: "Towns" }).getByRole("option");
  await expect(found).toHaveCount(6, landing);
  const [credit] = await Promise.all([page.waitForEvent("popup"), page.getByRole("link", { name: "OpenStreetMap contributors" }).click()]);
  await expect(credit.locator("body")).toContainText("Open Database Licence");
  await credit.close();
  // It is there still; and gone, with a press on anything else.
  await expect(found).toHaveCount(6);
  await page.getByRole("heading", { level: 1 }).click();
  await expect(found).toHaveCount(0);
  await where.click();
  await where.fill("san");
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowDown");
  await expect(found.nth(5)).toHaveAttribute("aria-selected", "true");
  await expect(found.nth(5)).toBeInViewport({ ratio: 0.9 });
  await where.fill("sydney");
  await expect(found.first()).toContainText("New South Wales");
  // Its keyboard put away: the field left, for nothing else.
  await where.evaluate((field) => field.blur());
  await expect(found.first()).toBeVisible();
  await found.first().click();
  const facing = page.getByRole("group", { name: "Facing" });
  await expect(facing.locator("output")).toHaveText("north");
  // North of the equator, to the south; and once it is said, as it was said.
  const overTo = async (town) => {
    await where.click();
    // Over the last one, whether or not the field was left since.
    await expect.poll(() => where.evaluate((field) => field.selectionEnd - field.selectionStart === field.value.length)).toBe(true);
    await where.pressSequentially(town);
    await expect(found.first()).toContainText(town);
    await page.keyboard.press("Enter");
    await expect(where).toHaveValue(new RegExp(`^${town}, `));
  };
  await overTo("London");
  await expect(facing.locator("output")).toHaveText("south");
  await facing.getByRole("button", { name: "Round to the right" }).click();
  await overTo("Sydney");
  await expect(facing.locator("output")).toHaveText("south-west");
});
