#!/usr/bin/env node
/*
 * Run Lighthouse against all 5 pages on a local server and report scores.
 * Usage: node scripts/lighthouse.js
 * Output: quality_reports/lighthouse/<page>.json + printed summary table.
 * Exits non-zero if any page misses the goal bars:
 *   accessibility >= 95, best-practices >= 95, performance >= 90, seo >= 90
 */
const { spawn } = require("child_process");
const chromeLauncher = require("chrome-launcher");
const fs = require("fs");
const path = require("path");

const BASE = "http://127.0.0.1:8080";
const PAGES = ["index", "about", "practice-areas", "team", "contact"];
const BARS = { performance: 90, accessibility: 95, "best-practices": 95, seo: 90 };
const CHROME_FLAGS = ["--headless=new", "--no-sandbox", "--disable-gpu"];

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
  const { default: lighthouse } = await import("lighthouse");
  const outDir = path.join("quality_reports", "lighthouse");
  fs.mkdirSync(outDir, { recursive: true });

  const server = await ensureServer();
  const chrome = await chromeLauncher.launch({ chromeFlags: CHROME_FLAGS });
  const rows = [];
  let failed = false;
  try {
    for (const name of PAGES) {
      const result = await lighthouse(`${BASE}/${name}.html`, {
        port: chrome.port,
        output: "json",
        logLevel: "error",
        onlyCategories: Object.keys(BARS),
      });
      const { lhr, report } = result;
      fs.writeFileSync(path.join(outDir, `${name}.json`), report);
      const scores = {};
      for (const cat of Object.keys(BARS)) {
        scores[cat] = Math.round(lhr.categories[cat].score * 100);
        if (scores[cat] < BARS[cat]) failed = true;
      }
      rows.push([name, ...Object.keys(BARS).map((c) => scores[c])]);
    }
  } finally {
    await chrome.kill();
    if (server) server.kill();
  }

  const header = ["page", ...Object.keys(BARS).map((c) => `${c}>=${BARS[c]}`)];
  console.log(header.join("\t"));
  for (const row of rows) console.log(row.join("\t"));
  if (failed) {
    console.error("\nFAIL: one or more pages below the goal bars.");
    process.exit(1);
  }
  console.log("\nPASS: all pages meet the goal bars.");
})();
