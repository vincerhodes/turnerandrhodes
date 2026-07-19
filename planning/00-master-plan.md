# Turner & Rhodes Solicitors — Static Site — Master Plan

## Context
Portfolio-quality static website for a fictional London law firm, "Turner & Rhodes." Brief: classic
City-of-London solicitors gravitas, used as a showcase for JS skills — interactive, not just a brochure.
No backend/build step: plain static HTML/CSS/JS, deployable anywhere (open the file, or any static host).

Decisions locked in with Vince (2026-07-18):
- **Niche**: played dead straight, not overtly jokey. General Sports Injury + Personal Injury, with a
  signature specialty in **squash/racquetball court injury claims** and **ocular (eye) trauma claims**,
  plus standard slip/trip & public liability. The gravitas-applied-to-a-niche *is* the joke — copy reads
  like real solicitor marketing copy, deadpan.
- **Content**: fully invented placeholder content (fictional address, partners, stats) — clearly a demo
  site, easy to swap for real details later.
- **JS features**: scroll-driven reveals/parallax, an interactive claim calculator, dark/light theme
  toggle (persisted), animated stat counters + an interactive timeline.
- **Scope**: standard 5 pages — Home, About, Practice Areas, Our Team, Contact.

## Approach

### Visual system
- CSS custom properties, two themes toggled via `data-theme` on `<html>`, persisted in `localStorage`:
  - **Chambers Dark** (default): navy `#0f1f3d` base, oxblood `#7a1f2b` accent, brass `#b08d3f` accent.
  - **Reading Room Light**: cream `#f4efe4` base, same navy/oxblood/brass accents on light ground.
- Type: Playfair Display (headings) + Inter (body), self-hosted as variable latin-subset woff2 in
  `assets/fonts/` via `css/fonts.css` (preloaded, `font-display: swap`) — moved off the Google Fonts
  CDN in the Phase 2 elevation pass; system serif/sans fallback stacks remain for offline resilience.
- Motifs: thin brass rule lines, inline-SVG "T&R" crest as favicon/logo mark, CSS-gradient textures
  instead of photos (no image assets to source).

### Pages (shared header/nav/footer markup repeated per page — no templating layer, this is buildless)
1. `index.html` — hero (parallax + scroll-reveal), animated stat counters, practice-area teasers,
   testimonials, CTA.
2. `about.html` — interactive firm-history timeline, founding partner bios (Mr. Turner, Ms. Rhodes),
   values.
3. `practice-areas.html` — practice-area cards (Sports Injury, Squash & Racquetball Court Claims,
   Ocular & Eye Trauma, Slip/Trip & Public Liability, Premises Liability for Sports Clubs) + the
   **interactive claim calculator** centerpiece (incident type + severity + weeks off work → estimate
   range, with deadpan disclaimer).
4. `team.html` — partner/associate cards, CSS-generated monogram avatars (no photo assets), credentials.
5. `contact.html` — fictional office details + client-validated enquiry form. **No backend**: form
   validates and shows a confirmation state via JS only — does not send anywhere. Flagged in code +
   on-page so it's obvious a real backend (Formspree/Netlify Forms/mailto) needs wiring before go-live.

### JS modules (vanilla, no framework/build step, `<script defer>`)
- `js/main.js` — nav incl. mobile menu, theme toggle + persistence, IntersectionObserver scroll-reveal,
  hero parallax (guarded by `prefers-reduced-motion`).
- `js/counters.js` — animated count-up stats on scroll-into-view; interactive About-page timeline.
- `js/calculator.js` — claim estimator state/logic.

### File layout
```
turnerandrhodes/
  index.html
  about.html
  practice-areas.html
  team.html
  contact.html
  css/style.css
  css/fonts.css
  assets/fonts/
  js/main.js
  js/counters.js
  js/calculator.js
  assets/favicon.svg
  planning/00-master-plan.md
```

### Process
1. ✅ `git init`, working on branch `site/initial-build` (no remote configured yet — stays local until
   Vince sets one up for a PR; never commit straight to `main` per standing cross-project rule).
2. Build all files directly, single-author pass (keeps class names/markup consistent across pages).
3. Review pass: small Workflow, one agent per file auditing correctness/accessibility/responsiveness,
   findings adversarially verified, one ranked report — fix confirmed issues directly. Session model is
   already Sonnet 5 so no tiering change needed before running it.
4. Visual verification in Chrome (claude-in-chrome).

## Verification
- Open `index.html` (or `python3 -m http.server` from the project dir) in Chrome, click through all 5
  pages via nav.
- Toggle dark/light theme, reload, confirm persistence.
- Scroll each page: stat counters animate once, reveal-on-scroll sections fade/slide in, hero parallax
  moves subtly.
- Practice Areas: run the claim calculator with 2–3 input combos, confirm output updates correctly.
- Resize to mobile width, confirm nav collapses to a working mobile menu.
- Check browser console for zero JS errors across all 5 pages.
