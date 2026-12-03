# Development Status

**Last Updated:** 2026-12-03
**Branch:** `feat/agentic-frontier` (redesign "The Agentic Frontier", 17 tasks, all done)
**Status:** Redesign complete, QA passed (see [`superpowers/plans/qa-report.md`](superpowers/plans/qa-report.md)).
Blue revision done (palette, name-first hero, user Motion control, motion pass), see "Blue revision" below.

---

## Overview

Personal portfolio of **Imam Nur Arifin**, Frontend Engineer. The site is a single page styled as
a mission-control interface ("I don't just write code. I orchestrate intelligence."): technical
grid, monospace metadata, a WebGL intelligence core in the hero and brutalist cards with hard
shadows. Bilingual (Indonesian default / English), light and dark themes, responsive from 390 px.

### Blue revision (owner feedback, 2026-12-03)

1. **Palette:** the orange / lime / ivory scheme was replaced by electric blue + cyan on cool
   neutrals (token names unchanged, see "Design tokens").
2. **Hero hierarchy:** the owner's name is now the h1 (display type, family name in blue) with the
   role as a mono label; the tagline is a secondary `<p lang="en">` at ~45 % of its old size.
3. **Motion:** a navbar **Motion** control (Auto / On / Off, persisted) overrides the OS
   reduced-motion setting, plus a one-time hint for visitors whose OS asks to reduce, and a
   motion pass (name / tagline reveals, drifting grid, faster orbits, pointer parallax, tech
   marquee, scroll progress bar, section-number ticker, heading reveals, card pop-ins, timeline
   spine). Diagnosis: the site was designed to be fully static under `prefers-reduced-motion:
   reduce`, which Windows reports when "Animation effects" is off.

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
│   ├── main.tsx                # entry: fontsource imports, index.css, <StrictMode><App/>
│   ├── App.tsx                 # providers (Motion > Lang > Theme > Modals) + page; sections below the hero are React.lazy (retried, behind SectionsBoundary)
│   ├── index.css               # tokens (:root light, .dark, prefers-color-scheme default), @theme, utilities
│   ├── __tests__/              # App integration test, tokens/index.html test
│   ├── components/
│   │   ├── icons/              # GithubIcon, LinkedinIcon, WhatsAppIcon
│   │   ├── layout/             # Navbar, MotionToggle, MotionHint, ScrollProgress, SectionsBoundary, Footer,
│   │   │                       # SkipLink, Cursor, FloatingWhatsApp, LegacyHashRedirect
│   │   ├── modals/             # DialogFrame (focus trap, Esc, scroll lock), ProjectModal, CertificationModal, ContactModal
│   │   ├── sections/
│   │   │   ├── hero/           # HeroSection, HeroName (h1), HeroTagline, HeroCoreVisual, BootSequence, StatusPanel, OrbitalDecor
│   │   │   ├── marquee/        # TechMarquee (kinetic skills strip between hero and Operator)
│   │   │   ├── operator/       # OperatorSection, ProfileCard, CertificationGrid
│   │   │   ├── arsenal/        # ArsenalSection, ToolCard
│   │   │   ├── missions/       # MissionsSection, MissionCard, SubMissionPanel
│   │   │   ├── archives/       # ArchivesSection, DossierCard
│   │   │   ├── records/        # RecordsSection, MetricTile, GithubChart
│   │   │   └── connect/        # ConnectSection, CopyEmailButton
│   │   ├── three/              # IntelligenceCore (gate + lazy load), CoreScene (R3F), CoreFallback (SVG), useCoreEnv, coreConfig
│   │   └── ui/                 # SectionShell, SplitText, CodeTicker, Counter, Reveal, TiltCard, MagneticButton, StatusDot, Tag
│   ├── constants/              # data.ts, dictionary.ts, sections.ts, stats.ts, arsenal.ts, github.ts, index.ts
│   ├── hooks/                  # useTheme, useLang, useModals, useDialog, useContactForm, useLenis,
│   │                           # useActiveSection, useMediaQuery, useMotionPreference (MotionProvider),
│   │                           # usePrefersReducedMotion, useOffscreenPause, useScrollProgress, usePointerParallax
│   ├── motion/                 # easing.ts, variants.ts
│   ├── types/portfolio.ts      # content types (Localized<T>, Experience, SubMission, Metric, ...)
│   ├── utils/                  # capabilities (3D gate), career, arsenal, techIcons, links, retryImport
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
| 01 | `hero` | Mission Control | `HeroSection`, `HeroName`, `HeroTagline`, `BootSequence`, `StatusPanel`, `IntelligenceCore` | Owner's name (h1), role label, tagline (secondary `<p lang="en">`), intro, CTAs to Archives / Connect, status readout, 3D core; followed by the `TechMarquee` strip |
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
  (`sessionStorage`, so a reload in the same tab skips it), skippable; never shown while motion
  is reduced.
- **Smooth scroll:** Lenis (`duration 1.1`, `anchors: true`) only while motion is on.
- **Custom cursor:** only on fine pointers while motion is on.
- **Lazy sections:** imports go through `retryImport` (2 retries, 400 / 800 ms); if a chunk still
  fails, `SectionsBoundary` keeps hero, navbar and footer and shows a bilingual reload notice.
- **Floating WhatsApp:** fixed button, hidden while Connect or the footer is on screen.
- **Legacy deep links:** `LegacyHashRedirect` rewrites `#/about|skills|experience|projects` to the
  section id, waits for the lazy section, scrolls, and re-scrolls once after `document.fonts.ready`
  if the font swap moved the target.

### Motion preference (single source of truth)

`MotionProvider` (`hooks/useMotionPreference.tsx`) holds `mode: "system" | "on" | "off"`
(localStorage `af:motion`, default `system`) and derives `reduced = off || (system && OS reduce)`.
It writes `<html data-motion="on|off">` in the layout phase and renders framer's `<MotionConfig
reducedMotion>` (`user` / `never` / `always`). Every consumer reads it through
`usePrefersReducedMotion()`; CSS uses the `motion-on:` / `motion-off:` variants (keyed on
`data-motion`, never Tailwind's OS-only `motion-safe:`), and a `[data-motion="off"]` safety net
stops any CSS loop. Loops also pause off screen (`[data-offscreen="true"]`, `useOffscreenPause`).

- **Navbar control** (`MotionToggle`): "Motion: Auto / On / Off" (ID "Animasi: Otomatis / Aktif /
  Mati"), cycles on click / Enter / Space, the name starts with the visible text, changes are
  announced in a polite status region; icon only at `md` where the links need the room.
- **Hint** (`MotionHint`): when the OS asks to reduce and the mode is Auto, a one-time dismissible
  `role="status"` card explains why the page is still and offers "Turn Motion on" (dismissal in
  localStorage `af:motion-hint`).

**Motion reduced** (Off, or Auto + OS reduce): no boot overlay, no Lenis, no custom cursor, no
pointer parallax, counters show their final value, name / tagline / headings / cards render
static, no looping CSS animation, static 3D core fallback. The scroll progress bar stays (a
position indicator, not an animation). **Motion on**: everything animates, also over an OS
reduce request when the visitor chose "On" (the 3D core too, WebGL permitting).

---

## 3D Intelligence Core and its fallback

`IntelligenceCore` always renders `CoreFallback` (static SVG, also the accessible image). The live
scene (`CoreScene`, three + R3F, ~247 kB gzip) is a separate async chunk, requested only when
`useCoreEnv()` passes **and** the browser is idle after first paint (`requestIdleCallback`,
1.5 s timeout). It cross-fades in after its first frame. The WebGL probe itself also runs only at
idle time (it used to run during the first render; with software GL that cancelled the lazy
section chunks in flight and, without an error boundary, blanked the page).

The scene is **not** loaded (`canRender3D` in `utils/capabilities.ts`) when any of these holds:

- no WebGL (`webgl2`/`webgl` context probe fails);
- motion reduced (Motion "off", or "system" + OS reduce; re-evaluated live, switching it on
  unmounts the scene; Motion "on" enables the scene even when the OS asks to reduce);
- `pointer: coarse` **and** viewport width < 768 px (phones);
- `navigator.hardwareConcurrency <= 4`;
- `navigator.deviceMemory <= 4` (when the browser exposes it).

At runtime, WebGL context loss, a render error or a failed chunk load falls back to the SVG for
the rest of the session. Renderer limits: `dpr` capped at 1.5, 260 particles, `frameloop` switches
to `"demand"` when the hero is off screen. R3F 9.8 logs one `THREE.Clock` deprecation warning
when the scene mounts (upstream, harmless).

---

## Design tokens (blue revision)

Defined in `src/index.css` (`:root`, `.dark`, and the `prefers-color-scheme: dark` first-paint
default) and exposed as Tailwind colours of the same names.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--surface` | `#F3F6FC` | `#0B1220` | page background |
| `--surface-2` | `#E4EAF6` | `#162033` | cards, panels |
| `--ink` | `#0B1220` | `#F3F6FC` | text, borders, hard shadows |
| `--ink-soft` | `#162033` | `#E4EAF6` | secondary text |
| `--accent` | `#2B55F5` | `#6F8CFF` | electric blue: CTAs, badges, name line 2, focus ring |
| `--on-accent` | `#F3F6FC` | `#0B1220` | text / icons on accent fills, `::selection` |
| `--signal` | `#35D4FF` | `#35D4FF` | cyan status squares and highlights |
| `--muted` | `#7C879C` | `#7C879C` | offline status |
| `--charcoal` | `#0B1220` | `#0B1220` | theme-independent navy (text on cyan, modal backdrop) |
| `--focus` | `#2B55F5` | `#6F8CFF` | focus ring (>= 4.68:1 on both surfaces) |

All text pairs reach >= 4.5:1 in both themes (computed in `tokens.test.ts`; full table in the QA
report). The 3D core uses the same hexes (`CORE_COLORS`), the GitHub chart the light accent
(`2B55F5`). The proposed `#2F5BFF` was darkened to `#2B55F5` so blue text also passes on
surface-2 (4.68:1 instead of 4.28:1).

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

- **57 test files, 492 tests**, all passing (`pnpm test:run`, run twice after the blue revision).
- **Coverage (V8, lines): 98.88 %** (statements 97.63 %, branches 93.88 %,
  functions 98.02 %). Baseline before the redesign: 108 tests, 87.84 % lines.
- jsdom shims (`IntersectionObserver`, `matchMedia`, `scrollIntoView`) in `src/test/setup.ts`;
  `mockMatchMedia()` in `src/test/mockMedia.ts` for theme / reduced-motion / pointer cases.
- `src/__tests__/tokens.test.ts` guards the blue palette (and the absence of the retired orange /
  lime / ivory hexes in CSS and components), the dark-mode media default, the focus-ring contrast
  (>= 3:1) and every text pair (>= 4.5:1) in both themes, the on-accent pairing, index.html meta
  (description/OG/Twitter, theme-color per scheme, font preloads) and the "no stray text in
  `<head>`" rule.
- Motion: `useMotionPreference` (modes, persistence, overrides, framer config, `data-motion`),
  `motionConsumers.test.tsx` (every consumer animated under "on" + OS reduce, static under "off"
  + OS allow), navbar control, hint, marquee, scroll hooks, parallax, staggered variants.
- Browser QA (headless Chrome over CDP: responsive sweep, keyboard, reduced motion, 3D gate) and
  Lighthouse are documented in the QA report.

---

## Performance

Production build (`pnpm build`), gzip sizes:

| Chunk | Gzip | Loaded |
| --- | --- | --- |
| `index-*.js` (entry, incl. Lenis, motion provider, marquee) | 100.85 kB | initial |
| `variants-*.js` (React, framer-motion; modulepreload) | 62.14 kB | initial |
| `jsx-runtime-*.js` (modulepreload) | 3.42 kB | initial |
| **Initial JS total** | **166.41 kB** (before the blue revision 161.56 kB, budget <= 171 kB) | |
| Six section chunks + shared `SectionShell` / `TiltCard` | 1–8 kB each | lazy, requested on first render |
| `CoreScene-*.js` (three + R3F) | 246.75 kB | async, capable desktops only, after idle |
| `index-*.css` | 13.48 kB (the unused project gradient classes are gone) | initial |

- Lighthouse mobile (simulated throttling) on `pnpm preview`, after the blue revision:
  **Performance 88–92, Accessibility 100, Best Practices 100, SEO 100**; LCP 2.8–2.9 s (the hero
  tagline paragraph), CLS 0, TBT 120–260 ms (3 runs; before: 92–93, TBT 70–120 ms).
- All loops are CSS transform animations (compositor) that stop with Motion off and pause off
  screen; scroll-driven effects write transforms from one rAF-throttled listener (no re-renders).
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
   The Motion mode is persisted (localStorage).
7. **`contactModal.title` in Indonesian is English** ("Let's Work Together"), as in the old site.
8. **GitHub chart** is an `<img>` from `ghchart.rshah.org`; there is no fallback if the service is
   down.
9. **Canonical / og:url** point to `https://imamnura.com/` while the website channel in the data
   is `imamnura.online`; confirm which domain is live.

---

## Deployment

Static build in `dist/` (`pnpm build`). No CI/CD pipeline is configured in this repository.
