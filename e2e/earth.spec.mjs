import { test, expect } from "playwright/test";

/*
 * A design that is a globe has a tab of its own to turn it on (see
 * src/ui/globe), and a jumper started with another Earth than the one it is
 * published with knits that one.
 */
test.use({ serviceWorkers: "block" });

const landing = { timeout: 30_000 };
const tab = (page, name) => page.getByRole("tablist", { name: "This design" }).getByRole("tab", { name, exact: true });
/** Another of the tab's pages, by its dot. */
const turnTo = (page, name) => page.getByRole("tablist", { name: "Earth: its pages" }).getByRole("tab", { name, exact: true }).click();
const dial = (page, name) => page.getByRole("group", { name, exact: true });
const reading = (page, name) => dial(page, name).locator("output");
const badge = (page) => page.locator(".stage-badge");
const globe = (page) => page.getByRole("application", { name: /^The Earth inside the jumper/ });
const started = (page) => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((key) => key.startsWith("project-")))));

const open = async (page, query = "?tab=earth") => {
  await page.goto(`#/sweater/earth-raglan${query}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Whole Earth, raglan", landing);
};
/** The globe dragged from its middle, by so much of its width across and down. */
const drag = async (page, across, down) => {
  const { x, y, width } = await globe(page).boundingBox();
  await page.mouse.move(x + width / 2, y + width / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * (0.5 + across), y + width * (0.5 + down), { steps: 8 });
  await page.mouse.up();
};

test("the globe is turned by hand, by its dials, by the keys and by a place, and the page stays where it is", async ({ page }) => {
  await open(page);
  await expect(reading(page, "Spin")).toHaveText("15°E");
  await expect(badge(page)).toHaveText("M · From above");
  // Across, it spins about its poles and nothing else; and no page is swiped to under it.
  await drag(page, 0.3, 0.05);
  await expect(reading(page, "Spin")).toHaveText(/^\d+°W$/);
  await expect(reading(page, "Tip")).toHaveText("0°");
  await expect(tab(page, "Earth")).toHaveAttribute("aria-selected", "true");
  await expect(badge(page)).toHaveText(/^M · 0° \d+°W · From above$/);
  // Down, it tips to the north.
  await drag(page, 0.02, 0.25);
  await expect(reading(page, "Tip")).toHaveText(/^\d+°N$/);

  await page.getByRole("button", { name: /^Australia/ }).click();
  await expect(page.getByRole("button", { name: /^Australia/ })).toHaveAttribute("aria-pressed", "true");
  await expect(badge(page)).toHaveText("M · Australia · From above");
  await expect(reading(page, "Tip")).toHaveText("0°");
  await dial(page, "Spin").getByRole("button", { name: "Further west" }).click();
  await expect(reading(page, "Spin")).toHaveText("134°E");
  await dial(page, "Lean").getByRole("button", { name: "Lean to the right" }).click();
  await expect(reading(page, "Lean")).toHaveText("1° right");
  await globe(page).focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Shift+ArrowRight");
  await expect(reading(page, "Tip")).toHaveText("5°S");
  await expect(reading(page, "Spin")).toHaveText("133°E");
  // As it was published: a jumper like any other.
  await page.getByRole("button", { name: /^Africa/ }).click();
  await expect(badge(page)).toHaveText("M · From above");
});

test("a jumper started with an Earth of its knitter's own knits it, the way up chosen, and its link makes it again", async ({ page }) => {
  await open(page, "?tab=earth&size=xs&knit=up");
  await page.getByRole("button", { name: /^Asia/ }).click();
  await expect(badge(page)).toHaveText("XS · bottom up · Asia · From above", landing);
  await tab(page, "Start").click();
  await expect(page.locator(".ready-choices button").filter({ hasText: "Earth" })).toContainText("Asia at the front");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  const project = await started(page);
  expect(project).toMatchObject({ sweaterId: "earth-raglan", sizeId: "xs", bottomUp: true, made: { from: project.upTo, steps: [{ lay: { lat: 0, lon: 100, tilt: 0 } }] } });
  expect(project.edition).not.toBe(project.upTo);
  // Kept on the device, with the jumper from the neck down that it is drawn as.
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.startsWith("edition-earth-raglan--xs--")).length)).toBe(2);

  // Cleared, and opened again by its address.
  await page.goto(`#/project/${project.id.replace("project-", "")}`);
  await expect(page).toHaveURL(/jumper=/, landing);
  const address = page.url();
  await page.evaluate(() => localStorage.clear());
  await page.goto("about:blank");
  await page.goto(address);
  await expect(page.getByText("with an Earth of its knitter's own")).toBeVisible(landing);
  await page.getByRole("button", { name: "Start knitting it" }).click();
  await expect.poll(async () => (await page.evaluate(() => Object.keys(localStorage).some((key) => key.startsWith("project-")))) && (await started(page)).edition, landing).toBe(project.edition);
});

test("what is on it is chosen on a page of its own, and kept with the jumper", async ({ page }) => {
  await open(page, "?tab=earth&size=xs");
  await turnTo(page, "What's on it");
  const yarns = page.getByRole("button", { name: /^All the map has/ });
  // How many of its rounds that is, which is a good many.
  await expect(yarns).toContainText(/Three or more in \d{2,3} of \d{3} rounds/, landing);
  await page.getByRole("switch", { name: "Sea ice" }).click();
  await page.getByRole("switch", { name: "New Zealand" }).click();
  await page.getByRole("button", { name: /^Two at most/ }).click();
  await expect(yarns).toHaveAttribute("aria-pressed", "false");
  await tab(page, "Start").click();
  const chosen = page.locator(".ready-choices button");
  await expect(chosen.filter({ hasText: "Earth" })).toContainText("Africa no sea ice, no New Zealand, two yarns a round");
  // The desert is knitted as land, and its yarn is not bought.
  await expect(chosen.filter({ hasText: "Colours" })).toContainText("3 shades");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  expect((await started(page)).made.steps).toEqual([{ lay: { lat: 0, lon: 15, tilt: 0, seaIce: false, newZealand: false, two: true } }]);
});

test("how it is laid is chosen on a page of its own, and a jumper started so is kept and made again so", async ({ page }) => {
  await open(page, "?tab=earth&size=xs");
  await turnTo(page, "How it's laid");
  const card = (name) => page.getByRole("button", { name });
  const arms = page.getByRole("heading", { name: "Under the arms" });
  await expect(card(/^Each place once/)).toHaveAttribute("aria-pressed", "true", landing);
  await expect(arms).toHaveCount(0);

  // The size's maps are fetched only now. Not had, it says so, and stays as it was.
  await page.route("**/maps/*", (route) => route.abort());
  await card(/^Shapes kept/).click();
  await expect(page.getByRole("alert")).toContainText("could not be fetched");
  await expect(card(/^Each place once/)).toHaveAttribute("aria-pressed", "true");
  await page.unroute("**/maps/*");
  // And on its way, there is no starting without it; nor does the keyboard lose its place.
  let come;
  const coming = new Promise((resolve) => (come = resolve));
  await page.route("**/maps/*", async (route) => {
    await coming;
    await route.continue();
  });
  await card(/^Shapes kept/).focus();
  await page.keyboard.press("Enter");
  await expect(card(/^Shapes kept/)).toHaveAttribute("aria-busy", "true");
  await expect(card(/^Shapes kept/)).toBeFocused();
  await expect(page.locator(".ready-start")).toBeDisabled();
  come();
  await expect(card(/^Shapes kept/)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ready-start")).toBeEnabled();
  await page.unroute("**/maps/*");
  await expect(page.getByRole("alert")).toHaveCount(0);

  await expect(card(/^Folded/)).toHaveAttribute("aria-pressed", "true");
  await card(/^Seamed/).click();
  // Seen from the chest there is nothing to join; and back again, no seam is remembered.
  await card(/^From your chest/).click();
  await expect(arms).toHaveCount(0);
  await card(/^Sizes kept/).click();
  await expect(card(/^Folded/)).toHaveAttribute("aria-pressed", "true");
  await card(/^Seamed/).click();
  await expect(card(/^Seamed/)).toHaveAttribute("aria-pressed", "true");

  // Another size's maps not to be had, it is shown all the same, with the Earth laid as published and still turned as it was.
  await turnTo(page, "What's at the front");
  await page.getByRole("button", { name: /^Australia/ }).click();
  const size = (named) => page.locator(".size-option").filter({ hasText: named }).first();
  await page.route("**/maps/*", (route) => route.abort());
  await tab(page, "Construction").click();
  await size(/^M/).click();
  await expect(badge(page)).toHaveText("M · Australia · From above", landing);
  await tab(page, "Earth").click();
  await turnTo(page, "How it's laid");
  await expect(page.getByRole("alert")).toContainText("so each place is on it once");
  await expect(card(/^Each place once/)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ready-choices button").filter({ hasText: "Earth" })).toHaveText("EarthAustralia at the front; the map chosen could not be fetched");
  await page.unroute("**/maps/*");
  await turnTo(page, "What's at the front");
  await page.getByRole("button", { name: /^Africa/ }).click();
  await turnTo(page, "How it's laid");
  await card(/^Sizes kept/).click();
  await card(/^Seamed/).click();
  await expect(page.getByRole("alert")).toHaveCount(0);

  // Another size is laid by its own maps.
  await tab(page, "Construction").click();
  const theirs = page.waitForResponse(/maps\/raglan-s\.bin/);
  await size(/^S/).click();
  await theirs;
  await expect(badge(page)).toHaveText("S · From above", landing);
  await tab(page, "Start").click();
  await expect(page.locator(".ready-choices button").filter({ hasText: "Earth" })).toContainText("Africa sizes kept, seamed under the arms");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  expect((await started(page)).made.steps).toEqual([{ lay: { lat: 0, lon: 15, tilt: 0, seaIce: true, newZealand: true, two: false, map: "sizes", seam: true } }]);
});

test("a design that is no globe has no such tab", async ({ page }) => {
  await page.goto("#/sweater/feline-raglan?tab=earth");
  await expect(tab(page, "About")).toHaveAttribute("aria-selected", "true", landing);
  await expect(tab(page, "Earth")).toHaveCount(0);
});
