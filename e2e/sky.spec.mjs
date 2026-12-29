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
