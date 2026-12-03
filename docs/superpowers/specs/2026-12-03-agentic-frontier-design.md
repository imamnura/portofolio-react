# The Agentic Frontier — Portfolio Redesign & Refactor (Design)

Date: 2026-12-03 · Status: draft for approval
Source concept: `consept-design.md` (repo root). Extra content: `pengalaman-kerja-bluebird.md` / `.en.md` (in `C:\Users\imam.arifin\Project\`).

## 1. Intent and why
Imam Nur Arifin's portfolio (React 19 + Vite + Tailwind 4 + framer-motion, bilingual ID/EN, light/dark) is
redesigned from the current Uchiha soft-brutalism into **"THE AGENTIC FRONTIER — A Software Engineer's Mission
Control"** (tagline: *I DON'T JUST WRITE CODE. I ORCHESTRATE INTELLIGENCE.*), and the code is refactored so it is
fast, easy to maintain, scalable and clean. The result must not read as "a normal portfolio with a futuristic
background"; every section serves one narrative: an engineer who designs systems and orchestrates intelligence.

## 2. Goals / non-goals / anti-goals
Goals
- Single-page scroll experience with 7 sections: Hero (Mission Control), Operator Profile, Engineering Arsenal,
  Career Missions, Mission Archives, Performance Records, Establish Connection.
- New visual identity per concept palette/typography; strong layout even with motion off.
- One meaningful 3D "AI Intelligence Core" in the hero (lazy-loaded, fallback).
- Preserve all existing content, bilingual support, dark mode, contact modal, certifications, GitHub chart, tests.
- Add the Bluebird Group experience (Jan 2026 – present) from the two supplied markdown files.
- Accessibility (WCAG AA contrast, keyboard, focus, semantic HTML, reduced motion) and good mobile design.

Non-goals
- No backend/API changes, no rewrite from scratch, no new content invented.
- No GSAP, no post-processing / EffectComposer (not needed for one hero scene).

Anti-goals (failure even if it "works")
- Heavy first load or janky scroll; animation that hides content; hover-only interactions;
  fabricated stats/screenshots; generic SaaS-dashboard or template look.

## 3. Constraints
- Stack kept: React 19, Vite, Tailwind 4, framer-motion, Biome, Vitest, React Compiler, pnpm.
- New dependencies limited to: `three`, `@react-three/fiber`, `@react-three/drei` (only if tree-shaken helpers
  are really used; otherwise skip drei) and `lenis`. Three chunk must be lazy and not block LCP.
- Top-level folders preserved (`components/ constants/ types/ utils/ pages/`); restructure happens inside.
- Existing tests keep passing or are updated deliberately; new code gets tests (Vitest + RTL).
- Respect `prefers-reduced-motion` (already `MotionConfig reducedMotion="user"`); disable Lenis, 3D animation,
  cursor effects and heavy transforms in that mode and on touch/low-power devices.

## 4. Approaches considered (chosen: B)
- A. Full concept stack (R3F + GSAP/ScrollTrigger + Lenis + framer-motion): richest, heaviest, two overlapping
  animation systems.
- **B. Lean (chosen by Imam):** R3F only for the hero core (lazy, static SVG/CSS fallback); framer-motion for
  reveals, split-text, tilt, magnetic buttons, scroll progress; Lenis for smooth scroll; no GSAP.
- C. No Three.js (SVG/CSS 3D): lightest, but misses the 3D requirement.

## 5. Decisions already made with Imam
- Navigation: **A — one long scrolling page** with section anchors and active-section indicator.
- Experience data: Telkom Indonesia ends **Oct 2025** (period "Nov 2020 – Okt 2025" / "Nov 2020 – Oct 2025");
  Bluebird Group is "Jan 2026 – Sekarang / Present".
- Bluebird file's "delete before publishing" note must NOT appear on the site.
- Approach B above.

## 6. Design

### 6.1 Visual system (tokens in `index.css`, `@theme`)
Palette: ivory `#F4F0E7`, beige `#E9E5DA`, charcoal `#17191B`, graphite `#25292C`, electric orange `#FF6038`,
acid lime `#B6FF6A`, muted gray `#92938E`. Light theme = ivory surface/charcoal ink; dark theme = charcoal
surface/ivory ink (the existing toggle stays). Orange/lime only for interactive highlights and status.

> **Palette revision (2026-12-03, owner feedback).** The orange/lime/ivory scheme above is superseded by a
> blue one; token names are unchanged. Light: surface `#F3F6FC`, surface-2 `#E4EAF6`, ink `#0B1220`,
> ink-soft `#162033`, accent (electric blue) `#2B55F5`, on-accent `#F3F6FC`. Dark: surface `#0B1220`,
> surface-2 `#162033`, ink `#F3F6FC`, ink-soft `#E4EAF6`, accent `#6F8CFF`, on-accent `#0B1220`. Both:
> signal (cyan) `#35D4FF`, muted `#7C879C`, charcoal (navy) `#0B1220`. Blue for interactive highlights and
> large display text, cyan for status only; no orange anywhere. Hierarchy revision: the owner's name is the
> h1 and the tagline a secondary paragraph. Motion revision: a navbar Motion control (Auto / On / Off)
> overrides the OS reduced-motion preference. Contrast table: `plans/qa-report.md`.
Typography: oversized display face, a body face with strong contrast, monospace for metadata/coordinates;
fonts self-hosted or loaded with `display=swap`; exact families are the builder's call. Thick borders, hard
shadows, minimal radius, technical annotations (coordinates, section codes, large numerals), subtle noise,
technical grid. Remove Uchiha assets/components (`components/uchiha/*`, Japanese font/kanji labels).

### 6.2 Page structure
`App` renders one `main` with section components in order, each with an `id`, a numbered label and a mono
metadata strip. Legacy hash routes (`#/about` etc.) redirect to the matching anchor. Navbar: section links with
active state (IntersectionObserver), language and theme toggles, mobile menu, Contact CTA. Footer and floating
WhatsApp remain (WhatsApp button may merge into the Connection section on mobile).

| Section | Maps to existing | Notes |
|---|---|---|
| Hero — Mission Control | HeroSection | Headline reveal, personal intro, AI Core 3D, status indicators, CTA Projects + CTA Contact |
| Operator Profile | AboutSection + EducationCertSection | Profile "character sheet", summary, years of experience derived from real dates, specialization, role, philosophy only from existing text; certifications open existing modal |
| Engineering Arsenal | SkillsSection | Existing 8 skill groups mapped into concept categories (Frontend, Backend, Infra & DevOps, Testing & Quality, Engineering Tools, plus UI/State/Performance as needed); cards with hover/focus states, no percentage bars; **no "AI-Assisted Development" group unless data exists** |
| Career Missions | ExperienceSection | Vertical interactive timeline: Bluebird (top, with 6 expandable sub-missions), Telkom, Blanja.com, SALT |
| Mission Archives | ProjectsSection + ProjectModal | Dossier cards, 3D tilt, image parallax, expand; existing 6 projects and modal behaviour kept |
| Performance Records | GithubSection + real numbers | Counters only for real numbers (see 6.4) + GitHub contribution chart |
| Establish Connection | ContactModal + Footer contacts | Email, LinkedIn, GitHub, website, WhatsApp; CTA opens the existing contact form modal |

### 6.3 Hero & motion
Boot sequence (~1.5 s, skippable, once per session, never blocks content for reduced-motion users):
progressive text reveal → 3D core fades in → grid/technical elements animate in → nav becomes interactive.
AI Core: metallic icosahedron/sphere, wireframe shell, few orbiting objects, ≤ ~300 particles, mouse parallax,
subtle scroll-based camera movement, hover response; `dpr` capped, geometry reused, render on demand when off
screen. Fallback (static SVG/CSS) for no-WebGL, reduced motion, and low-end/mobile. Other motion: split-text
reveals, magnetic buttons and custom cursor (desktop/fine-pointer only), tilt cards, scroll progress, animated
grid and noise via CSS. Motion helpers live in a shared `motion/` module (replacing `utils/motionVariants`).

### 6.4 Data
- Extend `types/portfolio.ts` so an `Experience` can carry optional sub-missions
  (`{ title, summary, details/highlights, stack, scale, url? }` each bilingual) and optional metrics.
  Old experiences stay valid.
- Bluebird content comes verbatim from the two markdown files (ID and EN), using the "lengkap/portfolio" version per
  project, Tech stack and Scale lines; reservation URL `https://reservation.bluebirdgroup.com/id/car-rental`
  becomes a project link. Skills from Bluebird (OAuth/PKCE, RBAC, Next.js, TanStack Query, Vitest, SonarQube,
  Kubernetes, etc.) are merged into `skills`.
- Performance Records numbers must be real and traceable: from Bluebird files (≈1,400 commits, 17 repos,
  6 published libraries, 4,458 tests in reservation suite, 601 / 382 / 137 / 107 / 22 commits per area,
  coverage figures labelled "per repo docs") and existing experience claims (25%, 30–40%, >80%, 25–35%,
  20%, 15–25 pts, 10–20%). Each stat keeps its context label; none are invented.

### 6.5 Code structure (inside existing top-level folders)
```
src/
  components/
    layout/    Navbar, Footer, SectionShell, Cursor, BootSequence
    sections/  hero/ operator/ arsenal/ missions/ archives/ records/ connect/  (component + local parts)
    ui/        Button(Magnetic), Card, Tag, StatusDot, SplitText, Counter, TiltCard, Grid/Noise
    three/     IntelligenceCore (lazy), CoreFallback
    modals/    ProjectModal, CertificationModal, ContactModal
  hooks/       useActiveSection, useReducedMotion wrapper, useMediaQuery, useLenis, useInView
  motion/      variants, easing constants
  constants/ types/ utils/ (kept)
```
State (lang, theme, modals) moves out of the 150-line `App` into small contexts/hooks (`useLang`, `useTheme`,
`useModals`) to stop prop drilling of `t`/`lang`; sections read from context. Biome rules stay; components stay
small and typed; no business logic in presentational components.

## 7. Performance & quality bar (acceptance)
- Initial JS (before lazy 3D chunk) not larger than ~today's first bundle + Lenis; 3D chunk loads after first
  paint/idle; hero text is LCP and renders without waiting for WebGL.
- No layout shift from fonts/3D; animations use transform/opacity; ≥ ~60 fps on a mid laptop; mobile gets reduced
  scene and lighter motion.
- Lighthouse (mobile) targets: Performance ≥ 85, Accessibility ≥ 95 (builder to measure and report).
- `pnpm lint`, `tsc -b`, `pnpm test:run` pass; coverage for new logic (hooks, data mapping, counters, routing
  redirects); keyboard path through all sections and modals; visible focus; contrast AA in both themes.

## 8. Open items / my calls (please review)
1. **Project images:** the 6 existing projects use Unsplash stock photos. The concept forbids fabricated previews
   but no real screenshots exist. My call: keep the existing images for now (content preserved) and render Bluebird
   sub-missions with typographic/"blueprint" visuals instead of fake screenshots; real screenshots can be dropped
   in later via `images[]`.
2. Legacy routes: keep a minimal redirect for old hash paths; builder decides whether `react-router` can then be
   removed entirely.
3. "Operator" philosophy/years: derived only from existing summary text and dates (5+ years; earliest role Jan 2019).
4. Light/dark: both themes supported from the concept palette (dark = charcoal-based).
5. Fonts are the builder's choice within the "bold display + mono + readable body" brief.

## 8b. Additional calls made after builder check (my calls, please review)
1. **`consept-design.md` is binding** for the section list, section content requirements, interaction list,
   mobile/a11y/performance rules and "do not fabricate" rules. Where it is silent (exact layouts of hero,
   character sheet, dossier cards, boot sequence, status labels) the builder designs them following §6 and the
   concept's art direction; where it conflicts with approach B (GSAP/post-processing) approach B wins.
2. **Bluebird content source:** the two markdown files in `C:\Users\imam.arifin\Project\` are the source; copy the
   "Lengkap/Portfolio" version, Tech stack and Scale per project into `constants/data.ts`. Text is faithful in
   meaning; editorial trimming is allowed only to fit the expandable UI (never adding claims). Short LinkedIn
   versions can serve as card summaries.
3. **Counters:** animated counters only for single numbers (commits, repos, tests, libraries). Ranges and
   percentages (30–40%, 15–25 pts, >80%) render as static large type, not animated. Each stat has `value`,
   `label`, `context` (e.g. "per repo docs"), bilingual.
4. **3D fallback criteria:** use static fallback when WebGL is unavailable, `prefers-reduced-motion`, or
   `pointer: coarse` with viewport < 768px, or `navigator.hardwareConcurrency <= 4` / `deviceMemory <= 4` when
   exposed. Tablets/desktops get the full scene with capped DPR.
5. **Dependencies:** `@fontsource-*` self-hosted fonts are allowed in addition to the listed packages. Cursor,
   tilt and magnetic effects are hand-written (no libraries).
6. **Bundle baseline:** builder measures the current production build first and records it in the plan; Lighthouse
   is run locally against `vite preview`.
7. **Tests:** tests tied to removed components/routes (Uchiha, old routes) may be deleted or rewritten for the new
   components; coverage must not drop below the current level.
8. **Git:** create a new branch off `theme-soft-brutalism` (e.g. `feat/agentic-frontier`) and commit per phase.

## 9. Delivery phases (per concept, §9)
1 Audit → 2 Tokens & shared UI → 3 Layout + 7 sections + data → 4 Motion, Lenis, 3D core → 5 QA (a11y, responsive,
perf, tests). Work incrementally, committing per phase on a new branch (current: `theme-soft-brutalism`).
