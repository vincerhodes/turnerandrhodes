#!/usr/bin/env node
/*
 * Capture full-page screenshots of all 5 pages in both themes.
 * Usage: node scripts/screenshots.js <label>   (e.g. "before" / "after")
 * Output: quality_reports/screenshots/<label>/<page>-<theme>.png
 *
 * Requires the site to be served on http://127.0.0.1:8080 — this script
 * starts its own server if one is not already running.
 */
const { chromium } = require("@playwright/test");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const BASE = "http://127.0.0.1:8080";
const PAGES = ["index", "about", "practice-areas", "team", "contact"];
const THEMES = ["dark", "light"];

async function ensureServer() {
  try {
    const res = await fetch(BASE + "/index.html");
    if (res.ok) return null;
  } catch (_) {
    /* not running */
  }
  const server = spawn("python3", ["-m", "http.server", "8080", "--bind", "127.0.0.1"], {
    stdio: "ignore",
  });
  for (let i = 0; i < 50; i++) {
    await new Promise((r) => setTimeout(r, 200));
    try {
      const res = await fetch(BASE + "/index.html");
      if (res.ok) return server;
    } catch (_) {
      /* keep waiting */
    }
  }
  throw new Error("Could not start local server on port 8080");
}

(async () => {
  const label = process.argv[2];
  if (!label || !/^[a-z0-9-]+$/i.test(label)) {
    console.error("Usage: node scripts/screenshots.js <label>  (letters, digits, hyphens only)");
    process.exit(1);
  }
  const outDir = path.join("quality_reports", "screenshots", label);
  fs.mkdirSync(outDir, { recursive: true });

  const server = await ensureServer();
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (const theme of THEMES) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
      });
      await context.addInitScript((t) => {
        localStorage.setItem("tr-theme", t);
      }, theme);
      const page = await context.newPage();
      for (const name of PAGES) {
        await page.goto(`${BASE}/${name}.html`, { waitUntil: "networkidle" });
        // Force all scroll-reveal elements visible so full-page shots show everything.
        await page.evaluate(() => {
          document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
          window.scrollTo(0, document.body.scrollHeight);
        });
        await page.waitForTimeout(700);
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(outDir, `${name}-${theme}.png`),
          fullPage: true,
        });
        console.log(`captured ${name}-${theme}.png`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
    if (server) server.kill();
  }
})();
