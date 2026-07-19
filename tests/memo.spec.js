// @ts-check
// Incident memorandum generator — contact.html.
// Validation, memo rendering, action-button wiring, zero console errors.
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

/** Fill every required memo field with valid particulars. */
async function fillMemoForm(form) {
  await form.locator("#memo-name").fill("Violet Ashcombe");
  await form.locator("#memo-date").fill("2026-07-14");
  await form.locator("#memo-venue").fill("Court 3, Barbican Squash Club");
  await form.locator("#memo-type").selectOption("ball-strike");
  await form
    .locator("#memo-description")
    .fill("struck squarely in the eye by a cross-court drive");
  await form.locator("#memo-witnesses").fill("2");
}

test("memo: empty submit shows validation errors and renders no memo", async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto("/contact.html");
  const form = page.locator("#memo-form");
  await expect(form).toBeVisible();

  await form.locator('[type="submit"]').click();

  await expect(form.locator(".field.has-error").first()).toBeVisible();
  await expect(page.locator("#memo-output")).toBeHidden();
  expect(errors).toEqual([]);
});

test("memo: valid particulars generate the memorandum with action buttons", async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto("/contact.html");
  const form = page.locator("#memo-form");
  await fillMemoForm(form);
  await form.locator('[type="submit"]').click();

  const output = page.locator("#memo-output");
  await expect(output).toBeVisible();

  const doc = page.locator("#memo-document");
  await expect(doc).toContainText("Violet Ashcombe");
  await expect(doc).toContainText("MEMORANDUM");
  await expect(doc.locator(".memo-document__re")).toContainText(
    "Court 3, Barbican Squash Club"
  );

  const copyBtn = page.locator("#memo-copy");
  const printBtn = page.locator("#memo-print");
  await expect(copyBtn).toBeVisible();
  await expect(copyBtn).toBeEnabled();
  await expect(printBtn).toBeVisible();
  await expect(printBtn).toBeEnabled();
  expect(errors).toEqual([]);
});

test("memo: 'Other' incident type reveals and requires its own field", async ({ page }) => {
  const errors = watchConsole(page);
  await page.goto("/contact.html");
  const form = page.locator("#memo-form");

  const otherField = page.locator("#memo-other-field");
  await expect(otherField).toBeHidden();
  await form.locator("#memo-type").selectOption("other");
  await expect(otherField).toBeVisible();

  // Everything else valid but "Other" left blank — submit must flag it.
  await fillMemoForm(form);
  await form.locator("#memo-type").selectOption("other");
  await form.locator('[type="submit"]').click();
  await expect(otherField).toHaveClass(/has-error/);
  await expect(page.locator("#memo-output")).toBeHidden();

  await form.locator("#memo-other").fill("Injury sustained while disputing a let");
  await form.locator('[type="submit"]').click();
  const doc = page.locator("#memo-document");
  await expect(doc).toBeVisible();
  await expect(doc).toContainText("Injury sustained while disputing a let");
  expect(errors).toEqual([]);
});
