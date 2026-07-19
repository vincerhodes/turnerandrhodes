// @ts-check
// Smoke suite for the Turner & Rhodes static site.
// Base coverage: page loads, nav, theme persistence, contact form, zero console errors.
// Feature coverage (calculator, memo generator, case gallery) is appended as features land.
const { test, expect } = require("@playwright/test");

const PAGES = ["index", "about", "practice-areas", "team", "contact"];

/** Collect console errors + pageerrors for the lifetime of the returned collector. */
function watchConsole(page) {
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));
  return errors;
}

for (const name of PAGES) {
  test(`${name}: loads with zero console errors`, async ({ page }) => {
    const errors = watchConsole(page);
    const res = await page.goto(`/${name}.html`);
    expect(res && res.ok()).toBeTruthy();
    await page.waitForLoadState("networkidle");
    // Scroll through so IntersectionObserver / parallax code paths all run.
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let y = 0;
        const step = () => {
          y += 600;
          window.scrollTo(0, y);
          if (y < document.body.scrollHeight) setTimeout(step, 30);
          else resolve();
        };
        step();
      });
    });
    expect(errors).toEqual([]);
  });
}

test("nav: every header link resolves to a real page", async ({ page }) => {
  await page.goto("/index.html");
  // On mobile the links live behind the hamburger — open it first.
  const toggle = page.locator(".nav__toggle");
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
  // All five links present in the (now open) menu.
  for (const href of PAGES.map((p) => `${p}.html`)) {
    const link = page.locator(`.nav__links a[href="${href}"]`).first();
    await expect(link).toBeVisible();
  }
  // And every one resolves to a real page.
  for (const href of PAGES.map((p) => `${p}.html`)) {
    const res = await page.goto(`/${href}`);
    expect(res && res.ok()).toBeTruthy();
  }
});

test("theme: toggle switches theme and persists across reload", async ({ page }) => {
  await page.goto("/index.html");
  const html = page.locator("html");
  const before = await html.getAttribute("data-theme");
  await page.locator(".theme-toggle").first().click();
  const after = await html.getAttribute("data-theme");
  expect(after).not.toBe(before);
  await page.reload();
  expect(await html.getAttribute("data-theme")).toBe(after);
  await page.goto("/about.html");
  expect(await page.locator("html").getAttribute("data-theme")).toBe(after);
});

test("contact form: validates required fields and shows confirmation", async ({ page }) => {
  test.skip(!(await page.goto("/contact.html")).ok(), "contact page unavailable");
  const form = page.locator("#enquiry-form");
  await expect(form).toBeVisible();

  // Submit empty — native validation is disabled by JS, our errors should appear.
  await form.locator('[type="submit"]').click();
  await expect(page.locator(".field.has-error").first()).toBeVisible();
  await expect(page.locator("#form-success")).not.toBeVisible();

  // Fill valid data and submit.
  await form.locator('input[name="name"], input[type="text"]').first().fill("Test Claimant");
  const email = form.locator('input[type="email"]');
  await email.fill("claimant@example.com");
  const message = form.locator("textarea");
  if (await message.count()) await message.first().fill("Struck by a squash ball on Court 3.");
  await form.locator('[type="submit"]').click();
  await expect(page.locator("#form-success")).toBeVisible();
});
