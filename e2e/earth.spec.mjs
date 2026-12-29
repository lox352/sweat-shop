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

test("where you are is put at the front by a tap, and kept with the jumper, and there is no button where the browser is told no", async ({ page, context }) => {
  const locate = page.getByRole("button", { name: "Put where you are at the front" });
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 60.153, longitude: -1.143 });
  await open(page, "?tab=earth&size=xs");
  await dial(page, "Lean").getByRole("button", { name: "Lean to the right" }).click();
  await locate.click();
  // To the degree, and north straight up.
  await expect(reading(page, "Tip")).toHaveText("60°N");
  await expect(reading(page, "Spin")).toHaveText("1°W");
  await expect(reading(page, "Lean")).toHaveText("Upright");
  await expect(badge(page)).toHaveText("XS · 60°N 1°W · From above", landing);
  await tab(page, "Start").click();
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  const { id, made } = await started(page);
  // As it is kept, and goes into its link, and not only as it is said.
  expect(made.steps[0].lay).toMatchObject({ lat: 60, lon: -1, tilt: 0 });
  await page.goto(`#/project/${id.replace("project-", "")}`);
  await expect(page.locator(".jumper-kept")).toContainText("60°N 1°W at the front", landing);

  // The browser's own answers where it has no place to give: not found, which is said, with the Earth left as it was; then not allowed.
  const answer = (code) => page.evaluate((why) => { navigator.geolocation.getCurrentPosition = (_, failed) => failed({ code: why }); }, code);
  await open(page, "?tab=earth&size=xs");
  await answer(2);
  await locate.click();
  await expect(page.getByText("Couldn't find you")).toBeVisible();
  await expect(reading(page, "Tip")).toHaveText("0°");
  // Slow to come, it is said to be looked for, once; and by then the globe has been turned by hand, and is left as it is.
  await page.evaluate(() => {
    window.asked = 0;
    navigator.geolocation.getCurrentPosition = (found) => {
      window.asked++;
      window.answer = () => found({ coords: { latitude: 60, longitude: -1 } });
    };
  });
  await expect(page.getByText("Couldn't find you")).toHaveCount(0);
  await locate.focus();
  await page.keyboard.press("Enter");
  await expect(locate).toHaveAttribute("aria-busy", "true");
  await expect(locate).toBeFocused();
  await expect(page.getByText("Looking for you")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: /^Asia/ }).click();
  await page.evaluate(() => window.answer());
  await expect(locate).not.toHaveAttribute("aria-busy", "true");
  expect(await page.evaluate(() => window.asked)).toBe(1);
  await expect(reading(page, "Spin")).toHaveText("100°E");
  await expect(reading(page, "Tip")).toHaveText("0°");
  // Nor does it turn under a knitter who has gone on to start.
  await locate.click();
  await tab(page, "Start").click();
  await page.evaluate(() => window.answer());
  await expect(page.locator(".ready-choices button").filter({ hasText: "Earth" })).toContainText("Asia at the front");
  await tab(page, "Earth").click();
  await expect(reading(page, "Spin")).toHaveText("100°E");

  await answer(1);
  await locate.focus();
  await page.keyboard.press("Enter");
  await expect(locate).toHaveCount(0);
  await expect(page.getByText("Your browser won't say")).toBeVisible();
  await expect(page.getByRole("application")).toBeFocused();

  // And refused already, there never is one, and nothing is asked.
  await page.addInitScript(() => {
    navigator.permissions.query = async () => ({ state: "denied" });
    navigator.geolocation.getCurrentPosition = () => (window.asked = "too soon");
  });
  await page.reload();
  await expect(reading(page, "Tip")).toHaveText("0°", landing);
  await expect(locate).toHaveCount(0);
  expect(await page.evaluate(() => window.asked)).toBeUndefined();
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
  const arms = page.getByRole("heading", { name: "Places by the arms" });
  await expect(card(/^Shapes kept/)).toHaveAttribute("aria-pressed", "true", landing);
  await expect(card(/^Once/)).toHaveAttribute("aria-pressed", "true");

  // The size's maps are fetched only for some places twice. Not had, it says so, and stays as it was.
  await page.route("**/maps/*", (route) => route.abort());
  await card(/^Sizes kept/).click();
  await expect(card(/^Sizes kept/)).toHaveAttribute("aria-pressed", "true");
  await expect(card(/^Once/)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await card(/^Twice/).click();
  await expect(page.getByRole("alert")).toContainText("could not be fetched");
  await expect(card(/^Once/)).toHaveAttribute("aria-pressed", "true");
  await page.unroute("**/maps/*");
  // And on its way, there is no starting without it; nor does the keyboard lose its place.
  let come;
  const coming = new Promise((resolve) => (come = resolve));
  await page.route("**/maps/*", async (route) => {
    await coming;
    await route.continue();
  });
  await card(/^Twice/).focus();
  await page.keyboard.press("Enter");
  await expect(card(/^Twice/)).toHaveAttribute("aria-busy", "true");
  await expect(card(/^Twice/)).toBeFocused();
  await expect(page.locator(".ready-start")).toBeDisabled();
  // Another pressed before it has come is as well as it, as it would be after.
  await card(/^Shapes kept/).click();
  await expect(card(/^Shapes kept/)).toHaveAttribute("aria-busy", "true");
  come();
  await expect(card(/^Shapes kept/)).toHaveAttribute("aria-pressed", "true");
  await expect(card(/^Twice/)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ready-start")).toBeEnabled();
  await page.unroute("**/maps/*");
  await expect(page.getByRole("alert")).toHaveCount(0);

  // The other of the two maps is laid the same way by the arms. From the chest that is not a question; and back again, each place is once.
  await card(/^Sizes kept/).click();
  await expect(card(/^Sizes kept/)).toHaveAttribute("aria-pressed", "true");
  await expect(card(/^Twice/)).toHaveAttribute("aria-pressed", "true");
  await card(/^From your chest/).click();
  await expect(arms).toHaveCount(0);
  await card(/^Sizes kept/).click();
  await expect(card(/^Once/)).toHaveAttribute("aria-pressed", "true");
  await card(/^Twice/).click();
  await expect(card(/^Twice/)).toHaveAttribute("aria-pressed", "true");

  // Another size's maps not to be had, it is shown all the same, with each place on it once, its sizes still kept and still turned as it was.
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
  await expect(card(/^Sizes kept/)).toHaveAttribute("aria-pressed", "true");
  await expect(card(/^Once/)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ready-choices button").filter({ hasText: "Earth" })).toHaveText("EarthAustralia sizes kept; the map chosen could not be fetched");
  await page.unroute("**/maps/*");
  await turnTo(page, "What's at the front");
  await page.getByRole("button", { name: /^Africa/ }).click();
  await turnTo(page, "How it's laid");
  await card(/^Twice/).click();
  await expect(card(/^Twice/)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("alert")).toHaveCount(0);

  // Another size is laid by its own maps, a child's like any other.
  await tab(page, "Construction").click();
  const theirs = page.waitForResponse(/maps\/raglan-k1\.bin/);
  await expect(size(/^Kids 1/)).toContainText("3–4 years");
  await size(/^Kids 1/).click();
  await theirs;
  await expect(badge(page)).toHaveText("Kids 1 · From above", landing);
  await tab(page, "Start").click();
  await expect(page.locator(".ready-choices button").filter({ hasText: "Earth" })).toContainText("Africa sizes kept, some places twice");
  await page.getByRole("button", { name: "Start knitting" }).click();
  await expect(page).toHaveURL(/\/chart/, landing);
  expect(await started(page)).toMatchObject({ sizeId: "k1", made: { steps: [{ lay: { lat: 0, lon: 15, tilt: 0, seaIce: true, newZealand: true, two: false, map: "sizes", seam: true } }] } });
});

test("a design that is no globe has no such tab", async ({ page }) => {
  await page.goto("#/sweater/feline-raglan?tab=earth");
  await expect(tab(page, "About")).toHaveAttribute("aria-selected", "true", landing);
  await expect(tab(page, "Earth")).toHaveCount(0);
});
