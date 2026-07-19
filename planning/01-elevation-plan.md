# Turner & Rhodes — Elevation Plan (Phase 2)

## Context
Phase 1 (`planning/00-master-plan.md`) built a solid 5-page static site. This phase elevates it to a
portfolio-grade demo: a visible design upgrade plus three new interactive features, deadpan humour
intact. Locked with Vince 2026-07-19 (goal-mode contract).

## Hard constraints (do NOT violate)
- Static site only: plain HTML/CSS/JS. No framework, no bundler, no backend, no site runtime deps.
  `@playwright/test` + `lighthouse` are dev-only (package.json devDependencies).
- Contact form stays client-side only (validate + JS confirmation state).
- Deadpan tone: gravitas applied to squash-court injuries. Refine copy; never make it overtly jokey.
- Keep the Right Court SC `spotlight-card` ad on `index.html` and the footer partnership line.
- Work on branch `site/elevation`. Never commit to `main`.
- `quality_reports/` is gitignored — screenshots/Lighthouse output are artifacts, not source.

## Tooling (already scaffolded this phase)
- `npm install` → `@playwright/test@1.61.1`, `lighthouse@12.8.2` (dev only).
- `playwright.config.js` — uses system Chrome (`channel: "chrome"`), serves site via
  `python3 -m http.server 8080` webServer.
- `node scripts/screenshots.js <before|after>` → full-page PNGs, 5 pages × 2 themes, into
  `quality_reports/screenshots/<label>/`.
- `node scripts/lighthouse.js` → per-page scores into `quality_reports/lighthouse/*.json` and a
  printed summary table.
- `npm test` → Playwright smoke suite in `tests/smoke.spec.js`.

## Work items, in order

### 1. Baseline
- Run `node scripts/screenshots.js before` and `node scripts/lighthouse.js`; store results.

### 2. Design upgrade (all 5 pages, `css/style.css` + markup where needed)
Keep the Chambers Dark / Reading Room Light identity (navy/oxblood/brass, Playfair + Inter) but raise
the craft:
- Typography: real modular scale, refined measure/leading, small-caps/letter-spaced eyebrows,
  hanging punctuation on pull quotes where it reads well.
- Spacing: consistent section rhythm; cards and grids given more air.
- Motion: ease-out-expo style curves, staggered reveals, subtle hover lifts/underlines, focus-visible
  rings in brass. All motion guarded by `prefers-reduced-motion` (already the pattern in js/main.js).
- Components: richer cards (hairline brass rules, crest watermark motifs), refined buttons, better
  footer, header gains subtle backdrop blur + shrink-on-scroll.
- Both themes must look equally considered — check every change in dark AND light.

### 3. Feature: richer claim calculator (`practice-areas.html`, `js/calculator.js`)
- More input factors (incident type, severity, weeks off work, plus e.g. court-booking negligence /
  equipment failure modifiers — deadpan labels).
- Itemised estimate breakdown: per-line deadpan notes ("Loss of earnings — see Schedule of Loss,
  para. 4"), low/high range, existing disclaimer kept and refined.

### 4. Feature: incident memo generator (new section on `contact.html` or its own block; new `js/memo.js`)
- Form (name, date, court/venue, incident description, witnesses) → generates a formal deadpan
  solicitor's memo ("MEMORANDUM — Re: Incident on Court 3…") in a styled document panel.
- Copy-to-clipboard and `window.print()` (print stylesheet shows memo only) buttons.

### 5. Feature: case results gallery (`practice-areas.html` or `index.html`; new `js/cases.js`)
- Filterable grid of ~9–12 fictional settled claims: injury type, year, outcome band, deadpan
  one-paragraph summary. Filter chips by practice area; animated reflow.

### 6. Verification (the goal contract — all must hold)
- `npm test` exits 0: nav all 5 pages mobile+desktop, theme persists across reload, calculator
  computes, memo generates, gallery filters, contact form validates + confirms.
- `node scripts/lighthouse.js`: every page a11y ≥ 95, best-practices ≥ 95, performance ≥ 90, SEO ≥ 90.
- Zero JS console errors on every page in both themes (asserted in smoke tests).
- `node scripts/screenshots.js after` — before/after sets both under `quality_reports/screenshots/`.

## Stop rule
If a bar can't be reached (e.g. third-party fonts cap performance), record best achieved + evidence
in `quality_reports/` and report — do not game the metric or widen scope.

## Results (2026-07-19, verified)

- `npx playwright test` → **26 passed** (desktop + mobile): page loads, nav, theme persistence,
  contact form, calculator itemisation + reactivity, memo generation/validation, gallery filtering,
  zero console errors asserted everywhere.
- `node scripts/lighthouse.js` → **PASS**:

| page | perf | a11y | best-practices | seo |
|---|---|---|---|---|
| index | 100 (baseline 87) | 100 | 100 | 100 |
| about | 99 | 100 | 100 | 100 |
| practice-areas | 99 (baseline 94) | 100 | 100 | 100 |
| team | 100 | 100 | 100 | 100 |
| contact | 99 | 100 | 100 | 100 |

- Screenshots: `quality_reports/screenshots/{before,after-design,after}/` — 5 pages × 2 themes each.
- Fonts now self-hosted (`assets/fonts/`, variable woff2, `css/fonts.css`, preloaded) — this fixed
  the baseline index perf miss (87 → 100).
- Features shipped: itemised claim calculator (`js/calculator.js`, `css/features.css`), case results
  gallery (`js/cases.js`), incident memo generator with print stylesheet (`js/memo.js`, `css/memo.css`).
- Fixed en route: header "Enquire" button overlapped the hamburger at mobile width (hidden ≤860px);
  `.field[hidden]` was overridden by `.field{display:flex}` (guarded in memo.css).
