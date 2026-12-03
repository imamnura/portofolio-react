# Imam Nur Arifin — Portfolio

Personal portfolio of **Imam Nur Arifin**, Frontend Engineer. A single-page site in a
neo-brutalist style: thick black borders, hard shadows and one yellow accent on a warm white
(or near-black) surface.

- Seven sections on one page: **Home** (hero) → **About Me** → **Tech Stack** →
  **Work Experience** → **Projects** → **Achievements** → **Get in Touch**.
- Bilingual (Indonesian default, English), switchable at runtime. Light theme only.
  The hero leads with the owner's name (the h1) and a code-editor card that summarises the profile.
- Motion is kept light: name / tagline reveals, scroll progress bar, heading and card reveals,
  a timeline spine that draws with scroll (desktop), a custom cursor on fine pointers and
  magnetic / tilt micro-interactions. Scrolling itself is native (no scroll hijacking).
- Animations are always on; only visitors whose OS asks to reduce motion get static content.
- Dialogs for projects (image carousel), certifications and a contact form (mock submit, no
  backend), plus a floating WhatsApp button.

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19 (React Compiler), TypeScript 7 |
| Build | Vite 8 (Rolldown), pnpm |
| Styling | Tailwind CSS 4 with CSS custom-property design tokens (`src/index.css`) |
| Motion | framer-motion 14 |
| Fonts | Self-hosted `@fontsource-variable/*`: Bricolage Grotesque, Space Grotesk, JetBrains Mono |
| Icons | lucide-react + hand-written brand SVGs |
| Quality | Biome (lint + format), Vitest + Testing Library (jsdom), V8 coverage |

## Getting started

Requires pnpm and a Node version supported by Vite 8 (20.19+ or 22.12+).

```bash
pnpm install
pnpm dev            # dev server with HMR
pnpm build          # type-check (tsc -b) + production build into dist/
pnpm preview        # serve dist/ locally (http://localhost:4173)
```

## Quality checks

```bash
pnpm lint           # biome check . (lint + format check)
pnpm lint:fix       # apply Biome fixes
pnpm exec tsc -b    # type-check only
pnpm test           # Vitest watch mode
pnpm test:run       # single run
pnpm test:coverage  # single run with V8 coverage (text + html in coverage/)
```

## Project structure

```
src/
├── App.tsx                 # providers (Motion > Lang > Modals) + the single page
│                           # (hero eager, other sections lazy, retried, behind an error boundary)
├── main.tsx                # entry: fonts, global CSS, <App/> (MotionConfig lives in MotionProvider)
├── index.css               # design tokens (light), Tailwind theme, utilities
├── components/
│   ├── icons/              # brand SVG icons
│   ├── layout/             # Navbar, ScrollProgress, SectionsBoundary,
│   │                       # Footer, SkipLink, Cursor, FloatingWhatsApp, LegacyHashRedirect
│   ├── modals/             # DialogFrame + Project / Certification / Contact dialogs
│   ├── sections/<name>/    # hero, operator, arsenal, missions, archives,
│   │                       # records, connect
│   └── ui/                 # SectionShell, SplitText, CodeTicker, Counter, Reveal, TiltCard, MagneticButton, ...
├── constants/              # data.ts (content), dictionary.ts (id/en), sections, stats, arsenal
├── hooks/                  # useMotionPreference (MotionProvider, single source for motion),
│                           # language, modals, active section, contact form, media queries,
│                           # useOffscreenPause, useScrollProgress
├── motion/                 # shared easing + framer-motion variants
├── types/                  # portfolio content types
└── utils/                  # capability detection, career maths, tech icons, link helpers, retryImport
```

All visible content lives in `src/constants/data.ts` (profile, experience, projects,
certifications) and `src/constants/dictionary.ts` (UI strings in both languages); metrics shown in
Achievements live in `src/constants/stats.ts`.

Old hash routes from the previous multi-page version (`#/about`, `#/skills`, `#/experience`,
`#/projects`) are redirected to the matching section.

More detail (architecture, test and performance numbers, known limitations):
[`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md). The latest QA pass is in
[`docs/superpowers/plans/qa-report.md`](docs/superpowers/plans/qa-report.md).
