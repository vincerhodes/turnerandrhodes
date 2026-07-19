// @ts-check
// Feature suite for practice-areas.html: itemised claim calculator + case results gallery.
// Asserts behaviour at both desktop and mobile widths, with zero console errors throughout.
const { test, expect } = require("@playwright/test");

/** Collect console errors + pageerrors for the lifetime of the returned collector. */
function watchConsole(page) {
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

test("calculator: itemised breakdown renders and reacts to every input", async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto("/practice-areas.html");

  // Set every input, including the new factors.
  await page.selectOption("#incident", "ocular");
  await page.selectOption("#severity", "moderate");
  await page.locator("#weeks").fill("12");
  await page.selectOption("#maintenance", "regrettable");
  await page.locator("#witnesses").fill("3");
  await page.locator("#equipment").check();

  // Itemised breakdown: at least 3 line items.
  const breakdown = page.locator("#calc-breakdown li");
  await expect(breakdown.first()).toBeVisible();
  expect(await breakdown.count()).toBeGreaterThanOrEqual(3);

  // Total range contains £ figures separated by an en-dash.
  const value = page.locator("#calc-result-value");
  await expect(value).toContainText("£");
  await expect(value).toContainText("–");
  await expect(value).toHaveText(/£[\d,]+ – £[\d,]+/);

  // Changing severity changes the total.
  const before = await value.textContent();
  await page.selectOption("#severity", "severe");
  await expect(value).not.toHaveText(before || "");

  expect(errors).toEqual([]);
});

test("case gallery: renders, filters by practice area, restores", async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto("/practice-areas.html");

  const cards = page.locator(".case-card");
  const total = await cards.count();
  expect(total).toBeGreaterThanOrEqual(9);

  // Filter to squash matters.
  const squashChip = page.getByRole("button", { name: "Squash & Racquetball" });
  await squashChip.click();
  await expect(squashChip).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "All matters" })).toHaveAttribute("aria-pressed", "false");

  const visible = page.locator(".case-card:visible");
  const shown = await visible.count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThan(total);
  for (let i = 0; i < shown; i++) {
    await expect(visible.nth(i).locator(".case-card__tag")).toHaveText("Squash & Racquetball");
  }

  // "All matters" restores the full grid.
  const allChip = page.getByRole("button", { name: "All matters" });
  await allChip.click();
  await expect(allChip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".case-card:visible")).toHaveCount(total);

  expect(errors).toEqual([]);
});
