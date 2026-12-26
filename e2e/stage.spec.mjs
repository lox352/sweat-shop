import { expect, test } from "playwright/test";

/*
 * The jumper on its stage is as large as leaves room for what is chosen
 * under it: see StageLayout.css.
 */
test.use({ serviceWorkers: "block" });

const heightOf = (page, selector) => page.locator(selector).evaluate((node) => node.getBoundingClientRect().height);

test("the jumper has the larger part of a phone's screen it can, and a jumper begun keeps its way on in sight", async ({ page }, info) => {
  test.skip(info.project.use.isMobile !== true, "beside the rest on a wide screen, the stage is as tall as the page");
  await page.setViewportSize({ width: 402, height: 712 });
  await page.goto("#/sweater/hamefarin?size=m&tab=size");
  await expect(page.locator(".stage")).toBeVisible({ timeout: 20_000 });
  expect(await heightOf(page, ".stage")).toBeGreaterThan(712 * 0.42);
  // A short screen keeps room to choose in.
  await page.setViewportSize({ width: 375, height: 553 });
  expect(await heightOf(page, ".stage-side")).toBeGreaterThan(290);

  await page.setViewportSize({ width: 402, height: 712 });
  await page.getByRole("tab", { name: "Start" }).click();
  await page.locator(".ready-start").click();
  await page.getByRole("button", { name: "Stop knitting", exact: true }).click();
  await page.getByRole("link", { name: "Close the chart", exact: true }).click();
  expect(await heightOf(page, ".stage")).toBeGreaterThan(712 * 0.33);
  await expect(page.locator(".pages-page[data-current] .btn-primary").first()).toBeInViewport({ ratio: 1 });
});
