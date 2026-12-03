# Imam Nur Arifin — Portfolio ("The Agentic Frontier")

Personal portfolio of **Imam Nur Arifin**, Frontend Engineer. A single-page site styled as a
mission-control interface: *"I don't just write code. I orchestrate intelligence."*

- Seven sections on one page: **Mission Control** (hero) → **Operator Profile** →
  **Engineering Arsenal** → **Career Missions** → **Mission Archives** → **Performance Records** →
  **Establish Connection**.
- Bilingual (Indonesian default, English) and light/dark themes, both switchable at runtime;
  electric-blue / cyan palette on cool neutrals. The hero leads with the owner's name (the h1).
- A lazy-loaded WebGL "intelligence core" in the hero (three.js + React Three Fiber) with a static
  SVG fallback for mobile, low-end devices, no WebGL and reduced motion.
- Motion: boot sequence on the first visit of a session, name / tagline reveals, drifting grid,
  orbiting decor with pointer parallax, a kinetic tech marquee, scroll progress bar, section-number
  ticker, heading and card reveals, a timeline spine that draws with scroll, Lenis smooth
  scrolling, a custom cursor on fine pointers, magnetic/tilt micro-interactions.
- A navbar **Motion** control (Auto / On / Off, remembered) decides whether all of that runs:
  Auto follows `prefers-reduced-motion`, On and Off override it. Visitors whose OS asks to reduce
  motion get a one-time, dismissible hint offering to turn Motion on.
- Dialogs for projects (image carousel), certifications and a contact form (mock submit, no
  backend), plus a floating WhatsApp button.

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19 (React Compiler), TypeScript 7 |
| Build | Vite 8 (Rolldown), pnpm |
| Styling | Tailwind CSS 4 with CSS custom-property design tokens (`src/index.css`) |
| Motion | framer-motion 14, Lenis (smooth scroll) |
| 3D | three + @react-three/fiber (async chunk, capability-gated) |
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
├── App.tsx                 # providers (Motion > Lang > Theme > Modals) + the single page
│                           # (hero + marquee eager, other sections lazy, retried, behind an error boundary)
├── main.tsx                # entry: fonts, global CSS, <App/> (MotionConfig lives in MotionProvider)
├── index.css               # design tokens (light/dark), Tailwind theme, utilities
├── components/
│   ├── icons/              # brand SVG icons
│   ├── layout/             # Navbar, MotionToggle, MotionHint, ScrollProgress, SectionsBoundary,
│   │                       # Footer, SkipLink, Cursor, FloatingWhatsApp, LegacyHashRedirect
│   ├── modals/             # DialogFrame + Project / Certification / Contact dialogs
│   ├── sections/<name>/    # hero, marquee (TechMarquee), operator, arsenal, missions, archives,
│   │                       # records, connect
│   ├── three/              # IntelligenceCore (gate + lazy scene), CoreScene, CoreFallback
│   └── ui/                 # SectionShell, SplitText, CodeTicker, Counter, Reveal, TiltCard, MagneticButton, ...
├── constants/              # data.ts (content), dictionary.ts (id/en), sections, stats, arsenal
├── hooks/                  # useMotionPreference (MotionProvider, single source for motion), theme,
│                           # language, modals, Lenis, active section, contact form, media queries,
│                           # useOffscreenPause, useScrollProgress, usePointerParallax
├── motion/                 # shared easing + framer-motion variants
├── types/                  # portfolio content types
└── utils/                  # capability detection, career maths, tech icons, link helpers, retryImport
```

All visible content lives in `src/constants/data.ts` (profile, experience, projects,
certifications) and `src/constants/dictionary.ts` (UI strings in both languages); metrics shown in
Performance Records live in `src/constants/stats.ts`.

Old hash routes from the previous multi-page version (`#/about`, `#/skills`, `#/experience`,
`#/projects`) are redirected to the matching section.

More detail (architecture, 3D fallback rules, test and performance numbers, known limitations):
[`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md). The latest QA pass is in
[`docs/superpowers/plans/qa-report.md`](docs/superpowers/plans/qa-report.md).
