# QA Report — The Agentic Frontier (Task 17)

**Date:** 2026-12-03 · **Branch:** `feat/agentic-frontier` · **Build under test:** `pnpm build` +
`pnpm preview` (port 4174), headless Chrome 158 driven over the DevTools protocol by scratch scripts
(not committed). Screenshots were reviewed by eye; they are not stored in the repo.

## Summary

| Pass | Result |
| --- | --- |
| 1. Responsive sweep (1440 / 1024 / 768 / 390, light + dark) | ✅ no horizontal overflow, no clipped text; 1 layout bug found and fixed (Arsenal tool names at 768 px) |
| 2. Keyboard | ✅ logical Tab order, visible focus ring on every stop, 3 dialogs trap focus, Esc closes, focus returns |
| 3. Reduced motion | ✅ no boot, no Lenis, no cursor, counters final, no looping animation, static 3D core |
| 4. 3D gate (WebGL on) | ✅ chunk only on a capable desktop, after first paint; never on mobile / ≤ 4 cores / ≤ 4 GB |
| 5. Lighthouse mobile | ✅ Performance 92–93, Accessibility 100, Best Practices 100, SEO 100 (was 83 / 100 before the fixes) |
| 6. Functional parity | ✅ with two documented behaviour changes (CV button, routes → sections) |
| Contrast audit (light + dark) | ✅ all text pairs ≥ 4.5:1; light-theme focus ring failed 3:1 and was fixed |

## Fixes made during this task

| Item | Fix | Evidence |
| --- | --- | --- |
| A. Floating WhatsApp over hero text | Hero intro keeps a 4.5 rem right lane below `sm`; the hero footer strip has `sm:pr-[5.5rem]` | Probe of text rects vs. button rect at first view: 390 px 1 hit ("Saya membangun antarmuka…") and 1024 px 1 hit (coordinates decoration) before, **0 hits at 390 / 768 / 1024 / 1440 after** |
| B. Dark first-paint flash | `@media (prefers-color-scheme: dark) { :root:not(.light) { dark tokens } }` + ThemeProvider sets `.dark`/`.light` in a layout effect | JS blocked, dark OS: body `rgb(23,25,27)` before any script; light OS: ivory. Toggle light under dark OS → `.light`, ivory; toggle dark under light OS → `.dark`. Unit tests for both directions and the layout-phase timing |
| C. Deep-link drift after font swap | `LegacyHashRedirect` re-scrolls once after `document.fonts.ready` if the target moved > 1 px (guarded, disposed on unmount) | 3 new tests (moved / not moved / unmounted) |
| D. useActiveSection mutation storm | MutationObserver re-sync throttled to one `requestAnimationFrame`; cleanup cancels the frame | 2 new tests (burst → 1 frame, 1 sync; unmount cancels) |
| E. Contact close guard in App | `useContactForm().requestClose` (ignored while submitting, else dismiss + close); App passes it straight through | 3 new hook tests |
| F. index.html meta | Description / OG / Twitter state "Frontend Engineer" + tagline; titles "Imam Nur Arifin — Frontend Engineer"; keywords updated; `theme-color` per colour scheme (#F4F0E7 / #17191B); `color-scheme` meta | tokens.test.ts asserts all of them |
| G. Contrast | New `--focus` token: charcoal ring in light (15.5:1), orange in dark (5.86:1) | tokens.test.ts computes the ring contrast in both themes |
| Lighthouse CLS 0.188 | Preload the three latin variable fonts from index.html (hero no longer shifts when fonts swap in) | CLS 0.188 → **0** |
| Label in name (WCAG 2.5.3) | Language button name now starts with its visible code ("EN, Switch language"); certification buttons are named by their visible text plus an sr-only "View certification details:" prefix | Navbar + Operator tests; Lighthouse `label-content-name-mismatch` now passes |
| Arsenal at 768 px | Tool list is single-column while the groups sit side by side (`md`), two columns again from `lg`; names may wrap anywhere as a safety net | "TypeScript", "JavaScript", "Micro Frontends", "Material UI" overflowed their 130 px cards before; clean after |
| H. Minor cleanups | SplitText char-mode test asserts the U+00A0 token explicitly; dead `focus-within` styles removed from the non-focusable ToolCard; `GITHUB_CHART_COLOR` moved to `constants/github.ts` with a comment and a test that it equals `--accent` | tests |

## 1. Responsive sweep

Each run: load (boot plays), scroll to each of the 7 sections (extra shots for tall ones) and the
footer; at every stop `documentElement.scrollWidth` vs `innerWidth`, elements whose text is clipped
by `overflow: hidden/clip`, and readable text nodes extending past the viewport. Run twice (before
and after the fixes); final run:

| Width | Theme | scrollWidth / innerWidth | Clipped / off-screen text | Console |
| --- | --- | --- | --- | --- |
| 1440 × 900 | light, dark | 1425 / 1440 (15 px = scrollbar) | none | clean |
| 1024 × 768 | light, dark | 1009 / 1024 | none | clean |
| 768 × 1024 | light, dark | 753 / 768 | none | clean |
| 390 × 844 | light, dark | 390 / 390 | none | clean |

Per breakpoint (from the screenshots):

- **1440:** hero headline overlaps the core as designed, status panel on the core's corner, intro +
  CTAs beside it; sections use the 7xl container, Operator profile is a two-column card,
  certifications in two columns, Records 2 + 3 tile grid, Connect headline beside the channel list.
- **1024:** same composition, narrower; nav links still inline; the FAB no longer touches the hero
  footer strip.
- **768:** nav inline with CONNECT; hero stacked (headline, core, intro); Arsenal groups side by
  side with single-column tools (fixed); dossiers in two columns; Records tiles 2-up, impact tiles
  3-up; Connect stacked.
- **390:** reorganised, not just shrunk: hamburger menu, headline at 12vw on four lines, core
  pushed right and cropped, intro text keeps clear of the FAB, CTAs stacked, status panel full
  width, every grid single column, mission timeline rail on the left, footer stacked.

Issues still open (not fixed, minor): at 390 px the Arsenal section is long (one tool per row for
~20 tools); this is acceptable but a 2-column compact chip list could shorten it.

## 2. Keyboard pass

Tab from page load (after boot) at 1440 light, 1024 dark and 390 dark:

- Order: skip link → logo → nav links (desktop) or language / theme / menu (390) → CONNECT →
  hero CTAs → scroll hint → 9 certification buttons → mission expand → dossier "open" / "live"
  links → GitHub username link → chart scroll region → Connect CTA, copy e-mail, 5 channels →
  footer icons → "↑ Mission Control" → back to the skip link. Order follows the visual order.
- Every stop has a visible 3 px outline (`--focus`), all stops scroll into view, no focus lands on
  hidden elements. The floating WhatsApp button is `tabIndex=-1` while hidden and sits after the
  footer in DOM order, so keyboard users reach WhatsApp through the Connect and footer links.
- Skip link + Enter → focus on `<main id="main">`.
- Dialogs, opened with Enter on their trigger:

| Dialog | Opens, labelled | Focus inside | Tab / Shift+Tab stay inside | Esc closes | Focus returns to |
| --- | --- | --- | --- | --- | --- |
| Contact ("Kirim Pesan") | "Let's Work Together" | yes | yes (3 fields, send, close) | yes | "Kirim Pesan" |
| Project (first dossier) | "MyCarrier Platform" | yes | yes (prev/next, 3 dots, live link, close) | yes | "Buka dokumen: MyCarrier Platform" |
| Certification (first tile) | "Ai For React Developers" | yes | yes (close ×2) | yes | the tile |

- Mission expand (Bluebird, 6 sub-missions): Enter flips `aria-expanded` false → true, the
  controlled panel becomes visible and its links are reachable; Enter again collapses.

## 3. Reduced-motion pass

`--force-prefers-reduced-motion`, 1440 (WebGL available) and 390 (touch):

| Check | 1440 | 390 |
| --- | --- | --- |
| Boot overlay at 400 ms | absent | absent |
| Lenis (`html.lenis`) | absent | absent |
| Custom cursor | absent | absent |
| Counters right after jumping to Records | final: ~1,400 / 17 / 6 / 4,458 / 601 | same |
| Running infinite animations (`document.getAnimations()`) | 0 | 0 |
| 3D core | `fallback`, no canvas, CoreScene chunk never requested | same |
| Anchor click `#archives` | instant jump (same scrollY in all samples) | same |

With motion allowed, the looping animations are the orbit `spin-slow`, two status `pulse` dots and
the scroll-hint `bounce`; all are `motion-safe:` only.

## 4. 3D check (WebGL via SwiftShader)

| Emulation | Core state | CoreScene chunk |
| --- | --- | --- |
| Desktop 1440, 8 cores, 8 GB | `live`, canvas present | requested 704 ms after navigation, FCP 656 ms (after first paint, on idle) |
| Mobile 390, touch (`pointer: coarse`), 8 cores | `fallback` | not requested |
| Desktop 1440, 4 cores | `fallback` | not requested |
| Desktop 1440, 8 cores, `deviceMemory` 4 | `fallback` | not requested |

Console with the live scene: only the known R3F `THREE.Clock: This module has been deprecated`
warning and SwiftShader "GPU stall due to ReadPixels" driver notices (software GL only). No
errors in any run.

## 5. Lighthouse (mobile, simulated throttling)

`npx --yes lighthouse@12` (12.8.2, not added to the project), headless Chrome, `http://localhost:4174/`.

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | SI |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Before fixes | 83 | 100 | 100 | 100 | 2.7 s | 2.8 s | 0 ms | 0.188 | 2.7 s |
| After, run 1 | 92 | 100 | 100 | 100 | 2.2 s | 2.9 s | 120 ms | 0 | 2.2 s |
| After, run 2 | 93 | 100 | 100 | 100 | 2.2 s | 2.9 s | 80 ms | 0 | 2.2 s |
| After, run 3 | 93 | 100 | 100 | 100 | 2.0 s | 2.9 s | 70 ms | 0 | 2.0 s |

- Targets met: Performance ≥ 85, Accessibility ≥ 95.
- Cause of the earlier miss: CLS 0.188, one shift of the hero core when the three web fonts swapped
  in (the headline re-wrapped). Preloading the latin subsets removed it.
- Remaining gap: LCP ≈ 2.9 s (score 0.81). The LCP element is the hero `<h1>`; 84 % of it is
  render delay, i.e. the client-rendered app must download and run the initial JS
  (161 kB gzip) before the headline exists. Lighthouse also lists ~79 KiB of "unused JavaScript"
  in the entry and framer-motion chunks at load time. Further gains would need pre-rendering the
  hero HTML (SSG) or trimming framer-motion from the first chunk; not done here.
- Unsplash project photos and the ghchart.rshah.org image are below the fold, lazy and do not show
  up in the mobile score.

## 6. Functional parity (vs the previous site)

| Feature | Status |
| --- | --- |
| Bilingual toggle (ID/EN), `<html lang>` | ✅ every visible string in both languages (dictionary parity test) |
| Dark mode toggle | ✅ now also follows the OS on first paint without a flash |
| Contact form dialog (mock submit) | ✅ idle → sending → success → auto-close; close ignored while sending |
| Project dialog with image carousel | ✅ prev/next, dot buttons, live link only when `demoUrl` is real |
| Certification dialog | ✅ |
| GitHub contribution chart | ✅ in Performance Records, orange squares, scrollable region |
| Floating WhatsApp button | ✅ hides over Connect/footer; kept clear of hero text |
| Social links (email, LinkedIn, GitHub, website, WhatsApp) | ✅ Connect channel list + footer icons (the old hero row of icons moved there) |
| SEO meta (description, OG, Twitter, canonical) | ✅ updated to the new positioning |
| CV link | **changed:** the old hero had a "Download CV" button pointing at `profile.cvUrl = "#"` (a dead link). The new site has no CV button; add one when a real CV file exists |
| Pages / routes | **changed:** HashRouter pages became sections of one page; `#/about`, `#/skills`, `#/experience`, `#/projects` redirect to `operator`, `arsenal`, `missions`, `archives` |

## Contrast audit (WCAG 2.x, computed)

Ratios computed from the palette for every token pair used for text or UI state. Text needs
4.5:1 (3:1 for large text), UI components / focus indicators 3:1.

| Theme | Pair (fg on bg) | Ratio | Needs | Result | Where |
| --- | --- | --- | --- | --- | --- |
| light | ink on surface | 15.50 | 4.5 | PASS | body text, headings, nav |
| light | ink-soft on surface | 12.89 | 4.5 | PASS | secondary text, labels |
| light | ink on surface-2 | 14.01 | 4.5 | PASS | cards, panels, inputs |
| light | ink-soft on surface-2 | 11.65 | 4.5 | PASS | secondary text on cards |
| light | surface on ink | 15.50 | 4.5 | PASS | inverted chips / buttons, boot overlay |
| light | ink on accent | 5.86 | 4.5 | PASS | text on orange fills (CTAs, code badges, hovers) |
| light | charcoal on signal | 14.69 | 3 | PASS | contact success tile |
| light | charcoal on accent | 5.86 | 4.5 | PASS | `::selection` |
| light | signal / accent on charcoal | 14.69 / 5.86 | 4.5 / 3 | PASS | boot overlay log line / period |
| light | **accent (focus ring) on surface** | **2.64** | 3 | **FAIL → fixed** | ring is now `--focus` = charcoal: 15.50 (14.01 on surface-2) |
| light | accent on surface-2 | 2.39 | exempt | n/a | aria-hidden numerals with ink stroke |
| light | muted / signal on surface | 2.72 / 1.06 | exempt | n/a | status squares, always ink-bordered and labelled |
| dark | ink on surface | 15.50 | 4.5 | PASS | |
| dark | ink-soft on surface | 14.01 | 4.5 | PASS | |
| dark | ink on surface-2 | 12.89 | 4.5 | PASS | |
| dark | ink-soft on surface-2 | 11.65 | 4.5 | PASS | |
| dark | surface on ink | 15.50 | 4.5 | PASS | |
| dark | surface on accent (`dark:text-surface`) | 5.86 | 4.5 | PASS | every orange fill with text has the dark override |
| dark | focus ring (orange) on surface / surface-2 | 5.86 / 4.88 | 3 | PASS | |
| dark | accent on surface-2 | 4.88 | exempt | n/a | decorative numerals |

No component uses `text-muted`; `text-accent` and `text-signal` appear only on the charcoal boot
overlay and on aria-hidden numerals.

## Gate

| Check | Result |
| --- | --- |
| `pnpm lint` (whole repo) | clean |
| `pnpm exec tsc -b` | clean |
| `pnpm test:run` | 47 files, 361 tests pass |
| `pnpm test:coverage` | lines 98.40 % (statements 97.18, branches 93.32, functions 98.18); baseline 87.84 % |
| `pnpm build` | initial JS 161.50 kB gzip (entry 97.12 + variants 60.97 + compiler-runtime 3.41; budget 171 kB); CoreScene async chunk 246.74 kB gzip; CSS 13.47 kB gzip |
