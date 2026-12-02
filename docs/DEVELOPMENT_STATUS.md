# Development Status

**Last Updated:** 2026-12-03
**Branch:** `feat/agentic-frontier` (redesign "The Agentic Frontier", 17 tasks, all done)
**Status:** Redesign complete, QA passed (see [`superpowers/plans/qa-report.md`](superpowers/plans/qa-report.md))

---

## Overview

Personal portfolio of **Imam Nur Arifin**, Frontend Engineer. The site is a single page styled as
a mission-control interface ("I don't just write code. I orchestrate intelligence."): technical
grid, monospace metadata, a WebGL intelligence core in the hero and brutalist cards with hard
shadows. Bilingual (Indonesian default / English), light and dark themes, responsive from 390 px.

The previous multi-page "Uchiha" theme (HashRouter pages, anime artwork) has been removed. Old
deep links (`#/about`, `#/skills`, `#/experience`, `#/projects`) still land on the matching
section.

---

## Tech Stack

| Layer | Technology | Version |
| --- | --- | --- |
| Framework | React (+ React Compiler via Babel preset) | 19.3.x |
| Language | TypeScript | 7.0.x |
| Build tool | Vite (Rolldown) | 8.3.x |
| Styling | Tailwind CSS (`@tailwindcss/vite`) with CSS custom-property tokens | 4.3.x |
| Animation | framer-motion | 14.5.x |
| Smooth scroll | lenis | 1.3.x |
| 3D | three + @react-three/fiber | 0.187 / 9.8.x |
| Fonts | @fontsource-variable/bricolage-grotesque, space-grotesk, jetbrains-mono (self-hosted) | 5.3.x |
| Icons | lucide-react (+ custom brand SVGs in `components/icons`) | 1.x |
| Lint / format | Biome | 2.6.x |
| Tests | Vitest + Testing Library + jsdom, V8 coverage | 5.0.x |
| Package manager | pnpm | |

No router: the app is one page; `react-router` was removed.

---

## Folder Structure

```
portofolio-react/
├── public/                     # favicon.svg, logo.svg (og:image), robots.txt
├── index.html                  # SEO / OG / Twitter meta, theme-color per scheme, font preloads
├── src/
│   ├── main.tsx                # entry: fontsource imports, index.css, <MotionConfig reducedMotion="user">
│   ├── App.tsx                 # providers (Lang > Theme > Modals) + page; sections below the hero are React.lazy
│   ├── index.css               # tokens (:root light, .dark, prefers-color-scheme default), @theme, utilities
│   ├── __tests__/              # App integration test, tokens/index.html test
│   ├── components/
│   │   ├── icons/              # GithubIcon, LinkedinIcon, WhatsAppIcon
│   │   ├── layout/             # Navbar, Footer, SkipLink, Cursor, FloatingWhatsApp, LegacyHashRedirect
│   │   ├── modals/             # DialogFrame (focus trap, Esc, scroll lock), ProjectModal, CertificationModal, ContactModal
│   │   ├── sections/
│   │   │   ├── hero/           # HeroSection, BootSequence, StatusPanel, OrbitalDecor
│   │   │   ├── operator/       # OperatorSection, ProfileCard, CertificationGrid
│   │   │   ├── arsenal/        # ArsenalSection, ToolCard
│   │   │   ├── missions/       # MissionsSection, MissionCard, SubMissionPanel
│   │   │   ├── archives/       # ArchivesSection, DossierCard
│   │   │   ├── records/        # RecordsSection, MetricTile, GithubChart
│   │   │   └── connect/        # ConnectSection, CopyEmailButton
│   │   ├── three/              # IntelligenceCore (gate + lazy load), CoreScene (R3F), CoreFallback (SVG), useCoreEnv, coreConfig
│   │   └── ui/                 # SectionShell, SplitText, Counter, Reveal, TiltCard, MagneticButton, StatusDot, Tag
│   ├── constants/              # data.ts, dictionary.ts, sections.ts, stats.ts, arsenal.ts, github.ts, index.ts
│   ├── hooks/                  # useTheme, useLang, useModals, useDialog, useContactForm, useLenis,
│   │                           # useActiveSection, useMediaQuery, usePrefersReducedMotion
│   ├── motion/                 # easing.ts, variants.ts
│   ├── types/portfolio.ts      # content types (Localized<T>, Experience, SubMission, Metric, ...)
│   ├── utils/                  # capabilities (3D gate), career, arsenal, techIcons, links
│   └── test/                   # setup.ts (jsdom shims), mockMedia.ts
├── docs/
│   ├── DEVELOPMENT_STATUS.md   # this file
│   └── superpowers/            # redesign spec, plan, baseline and QA report
├── vite.config.ts              # tailwind + react + React Compiler (babel preset)
├── vitest.config.ts            # jsdom, setup file, V8 coverage
└── biome.json
```

Tests live next to the code in `__tests__/` folders.

---

## Sections

| # | Id | Title (EN / ID) | Main components | Content |
| --- | --- | --- | --- | --- |
| 01 | `hero` | Mission Control | `HeroSection`, `BootSequence`, `StatusPanel`, `IntelligenceCore` | Tagline (h1, LCP element), role, intro, CTAs to Archives / Connect, status readout, 3D core |
| 02 | `operator` | Operator Profile / Profil Operator | `ProfileCard`, `CertificationGrid` | Summary, derived "7+" years counter, role, location, specialisations, education, 9 certifications (dialog) |
| 03 | `arsenal` | Engineering Arsenal / Persenjataan Rekayasa | `ToolCard` | Skill groups mapped to concept categories (`utils/arsenal.ts`), devicons with letter fallback |
| 04 | `missions` | Career Missions / Misi Karier | `MissionCard`, `SubMissionPanel` | Timeline: Bluebird Group (current, 6 sub-missions, expandable), Telkom Indonesia, Blanja.com, SALT Indonesia |
| 05 | `archives` | Mission Archives / Arsip Misi | `DossierCard`, `ProjectModal` | 6 project dossiers; dialog with carousel; "live" link only when `demoUrl` is real |
| 06 | `records` | Performance Records / Catatan Performa | `MetricTile`, `Counter`, `GithubChart` | Counters (~1,400 commits, 17 repos, 6 libraries, 4,458 tests, 601 commits) + text metrics (30–40%, >80%, 15–25 pts), GitHub contributions chart |
| 07 | `connect` | Establish Connection / Bangun Koneksi | `ConnectSection`, `CopyEmailButton`, `ContactModal` | Contact CTA (mock form), copy e-mail, channel list (email, LinkedIn, GitHub, website, WhatsApp) |

Navbar links cover `operator`…`records`; the CONNECT button links to `#connect`. The active link
follows the section in the middle band of the viewport (`useActiveSection`).

---

## Global Behaviour

- **Theme:** `ThemeProvider` starts from `prefers-color-scheme` and puts `.dark` or `.light` on
  `<html>` in a layout effect (before first paint). Before JS runs, `index.css` already paints the
  dark tokens for dark-preferring users (`@media (prefers-color-scheme: dark) { :root:not(.light) }`),
  so there is no light flash; `.light` lets the manual toggle override a dark OS. Not persisted.
- **Language:** `LangProvider` (default `id`), sets `<html lang>`. Not persisted.
- **Dialogs:** `ModalsProvider` holds the open project / certification / contact dialog;
  `DialogFrame` traps focus, closes on Esc and backdrop, locks body scroll and returns focus to
  the opener. Lenis is paused while a dialog is open. The contact form is a mock
  (`useContactForm`: idle → submitting → success → auto-close; closing is ignored while sending).
- **Boot sequence:** a short terminal overlay on the first visit of a browser session
  (`sessionStorage`), skippable; never shown with reduced motion.
- **Smooth scroll:** Lenis (`duration 1.1`, `anchors: true`) only without reduced motion.
- **Custom cursor:** only on fine pointers without reduced motion.
- **Floating WhatsApp:** fixed button, hidden while Connect or the footer is on screen.
- **Legacy deep links:** `LegacyHashRedirect` rewrites `#/about|skills|experience|projects` to the
  section id, waits for the lazy section, scrolls, and re-scrolls once after `document.fonts.ready`
  if the font swap moved the target.

### Reduced motion (`prefers-reduced-motion: reduce`)

No boot overlay, no Lenis (native instant anchor jumps), no custom cursor, counters render their
final value, no looping CSS animation (`motion-safe:` only), SplitText and reveals render static,
and the 3D core shows its static fallback.

---

## 3D Intelligence Core and its fallback

`IntelligenceCore` always renders `CoreFallback` (static SVG, also the accessible image). The live
scene (`CoreScene`, three + R3F, ~247 kB gzip) is a separate async chunk, requested only when
`useCoreEnv()` passes **and** the browser is idle after first paint (`requestIdleCallback`,
1.5 s timeout). It cross-fades in after its first frame.

The scene is **not** loaded (`canRender3D` in `utils/capabilities.ts`) when any of these holds:

- no WebGL (`webgl2`/`webgl` context probe fails);
- `prefers-reduced-motion: reduce` (re-evaluated live: switching it on unmounts the scene);
- `pointer: coarse` **and** viewport width < 768 px (phones);
- `navigator.hardwareConcurrency <= 4`;
- `navigator.deviceMemory <= 4` (when the browser exposes it).

At runtime, WebGL context loss, a render error or a failed chunk load falls back to the SVG for
the rest of the session. Renderer limits: `dpr` capped at 1.5, 260 particles, `frameloop` switches
to `"demand"` when the hero is off screen. R3F 9.8 logs one `THREE.Clock` deprecation warning
when the scene mounts (upstream, harmless).

---

## Scripts

```bash
pnpm install
pnpm dev             # Vite dev server
pnpm build           # tsc -b && vite build
pnpm preview         # serve dist/
pnpm lint            # biome check .
pnpm lint:fix        # biome check --write .
pnpm format          # biome format --write .
pnpm test            # vitest (watch)
pnpm test:run        # vitest run
pnpm test:coverage   # vitest run --coverage
```

---

## Testing

- **47 test files, 361 tests**, all passing (`pnpm test:run`).
- **Coverage (V8, lines): 98.40 %** (statements 97.18 %, branches 93.32 %,
  functions 98.18 %). Baseline before the redesign: 108 tests, 87.84 % lines.
- jsdom shims (`IntersectionObserver`, `matchMedia`, `scrollIntoView`) in `src/test/setup.ts`;
  `mockMatchMedia()` in `src/test/mockMedia.ts` for theme / reduced-motion / pointer cases.
- `src/__tests__/tokens.test.ts` guards the palette, the dark-mode media default, the focus-ring
  contrast (≥ 3:1 in both themes), index.html meta (description/OG/Twitter, theme-color per
  scheme, font preloads) and the "no stray text in `<head>`" rule.
- Browser QA (headless Chrome over CDP: responsive sweep, keyboard, reduced motion, 3D gate) and
  Lighthouse are documented in the QA report.

---

## Performance

Production build (`pnpm build`), gzip sizes:

| Chunk | Gzip | Loaded |
| --- | --- | --- |
| `index-*.js` (entry, incl. Lenis) | 97.12 kB | initial |
| `variants-*.js` (React, framer-motion; modulepreload) | 60.97 kB | initial |
| `compiler-runtime-*.js` (modulepreload) | 3.41 kB | initial |
| **Initial JS total** | **161.50 kB** (baseline entry 161.53 kB, budget ≤ 171 kB) | |
| Six section chunks + shared `SectionShell` / `TiltCard` | 1–8 kB each | lazy, requested on first render |
| `CoreScene-*.js` (three + R3F) | 246.74 kB | async, capable desktops only, after idle |
| `index-*.css` | 13.47 kB | initial |

- Lighthouse mobile (simulated throttling) on `pnpm preview`: **Performance 92–93,
  Accessibility 100, Best Practices 100, SEO 100**; LCP 2.9 s (hero h1), CLS 0,
  TBT 70–120 ms.
- The three latin variable fonts are preloaded from `index.html` (removes the font-swap layout
  shift in the hero); every `@font-face` uses `font-display: swap`.
- Project images (Unsplash) and the GitHub chart are below the fold and `loading="lazy"`, so they
  do not affect the mobile score.

---

## Known Limitations / Follow-ups

1. **Project images are Unsplash stock photos**, not real screenshots of the projects.
2. **"5+ years" vs "7+"**: the profile summary text (ID/EN) says "5+ years" while the Operator
   counter derives **7+** from `careerStart: "2019-01"`. The summary text was left untouched (it is
   the owner's copy); update one of them.
3. **Project role / contribution is not shown**: the `Project` data has no role or contribution
   field, so dossiers show description, tech and links only.
4. **No CV download**: `profile.cvUrl` is `"#"`; the old hero's dead "Download CV" button was not
   carried over. Add a real file and a link when available.
5. **Contact form is a mock** (no backend). Integrate a service (e.g. Formspree, Resend) for real
   messages.
6. **Theme and language are not persisted** across reloads (theme follows the OS on each visit).
7. **`contactModal.title` in Indonesian is English** ("Let's Work Together"), as in the old site.
8. **GitHub chart** is an `<img>` from `ghchart.rshah.org`; there is no fallback if the service is
   down.
9. **Canonical / og:url** point to `https://imamnura.com/` while the website channel in the data
   is `imamnura.online`; confirm which domain is live.

---

## Deployment

Static build in `dist/` (`pnpm build`). No CI/CD pipeline is configured in this repository.
