# The Agentic Frontier Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the portfolio into a single-page "Mission Control" experience (7 sections, lazy 3D AI core, Lenis + framer-motion motion) and refactor the code into section/ui/layout/hooks modules, keeping all content, bilingual support, dark mode and tests healthy.

**Architecture:** One scrolling `main` composed of section components under `src/components/sections/*`, shared primitives in `components/ui`, layout in `components/layout`, 3D in `components/three` (lazy chunk). App-wide state (lang, theme, modals) moves into small context hooks in `src/hooks`. New dictionary keys and data fields are **added** first and old ones deleted only in Task 16, so the build and old tests stay green until the swap.

**Tech Stack:** React 19, Vite 8, Tailwind 4, framer-motion, Biome, Vitest + RTL; new: `three`, `@react-three/fiber`, `lenis`, `@fontsource-variable/*`.

**Spec:** `docs/superpowers/specs/2026-12-03-agentic-frontier-design.md` (concept: `consept-design.md`; Bluebird content: `C:\Users\imam.arifin\Project\pengalaman-kerja-bluebird.md` and `.en.md`)

## Global Constraints

- Stack kept: React 19, Vite, Tailwind 4, framer-motion, Biome, Vitest, React Compiler, pnpm. No GSAP, no post-processing, no `drei` unless a task proves it is needed.
- New dependencies only: `three`, `@react-three/fiber`, `lenis`, `@fontsource-variable/*`. Cursor, tilt, magnetic effects hand-written.
- Top-level folders preserved: `components/ constants/ types/ utils/ pages/`; `hooks/` is added (spec §6.5). `pages/` is emptied and removed in Task 16.
- Palette (verbatim): ivory `#F4F0E7`, beige `#E9E5DA`, charcoal `#17191B`, graphite `#25292C`, orange `#FF6038`, lime `#B6FF6A`, muted gray `#92938E`. Light = ivory surface / charcoal ink; dark = charcoal surface / ivory ink. Orange/lime only for interactive highlights and status.
  - **Palette revision (2026-12-03):** superseded by the blue palette, same token names: light surface `#F3F6FC` / surface-2 `#E4EAF6` / ink `#0B1220` / ink-soft `#162033` / accent `#2B55F5`; dark surface `#0B1220` / surface-2 `#162033` / ink `#F3F6FC` / ink-soft `#E4EAF6` / accent `#6F8CFF`; signal `#35D4FF`, muted `#7C879C`, charcoal `#0B1220`, new `--on-accent` (`#F3F6FC` light, `#0B1220` dark). See the spec §6.1 note and the QA report.
- Sections and ids, in order: `hero`, `operator`, `arsenal`, `missions`, `archives`, `records`, `connect`.
- Telkom Indonesia: "Nov 2020 - Okt 2025" / "Nov 2020 - Oct 2025". Bluebird Group: "Jan 2026 - Sekarang" / "Jan 2026 - Present".
- Never publish the "Catatan untuk Imam (hapus sebelum dipublikasikan)" note from the Bluebird files. No invented stats, screenshots or achievements. No "AI-Assisted Development" group (no data).
- Counters animate only single numbers; ranges/percentages render as static text. Each stat carries a context label.
- 3D fallback (static SVG/CSS) when: no WebGL, `prefers-reduced-motion`, `pointer: coarse` with viewport < 768px, `navigator.hardwareConcurrency <= 4`, or `deviceMemory <= 4` (when exposed). R3F `dpr` capped at 1.5, ≤ 300 particles, render only while visible.
- Reduced motion: no boot sequence, no Lenis, no custom cursor, counters show final value immediately, no looping animation.
- Interactions must not depend on hover alone; visible focus rings; AA contrast in both themes.
- Quality gate for every task: `pnpm lint`, `pnpm exec tsc -b`, `pnpm test:run` pass before commit. Coverage must not drop below the Task 1 baseline.
- Git: work on `feat/agentic-frontier` (from `theme-soft-brutalism`). Commit per task, Conventional Commits subject + descriptive body (what/why/verification). **Do not add `Co-Authored-By` or any Claude/Anthropic attribution** (user's global rule). Do not push.

## Review Focus

1. Legacy deep links `#/about`, `#/skills`, `#/experience`, `#/projects` must land on the matching section (not a blank page) — pinned in Task 7.
2. WebGL unavailable or context lost at runtime: hero still shows headline + static core, no console crash — Task 9.
3. A mission with no sub-missions (Telkom, Blanja, SALT) renders without an expand button; one with 6 sub-missions is keyboard-operable (`aria-expanded`) — Task 12.
4. Projects with `demoUrl === "#"` must not render a dead "live" link — Task 13.
5. Language/theme toggled mid-boot or with a modal open does not break layout or focus — Tasks 5 and 16.

---

### Task 1: Branch, dependencies, baseline

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`
- Create: `docs/superpowers/plans/baseline.md`

**Interfaces:** Produces: branch `feat/agentic-frontier`; recorded baseline (first-load JS size gzip, `pnpm test:run` pass count, coverage %).

- [ ] **Step 1:** `git switch -c feat/agentic-frontier` (from `theme-soft-brutalism`).
- [ ] **Step 2:** Run `pnpm install`, `pnpm build`, `pnpm test:coverage`; write the numbers (entry chunk gzip KB, total tests, line coverage %) to `docs/superpowers/plans/baseline.md`.
- [ ] **Step 3:** `pnpm add three @react-three/fiber lenis @fontsource-variable/bricolage-grotesque @fontsource-variable/space-grotesk @fontsource-variable/jetbrains-mono` and `pnpm add -D @types/three`.
- [ ] **Step 4:** Verify `pnpm build` and `pnpm test:run` still pass (nothing imports the new packages yet).
- [ ] **Step 5:** Commit `chore(deps): add three, r3f, lenis, fontsource and record baseline`.

### Task 2: Design tokens, fonts, base CSS

**Files:**
- Modify: `src/index.css`, `src/main.tsx`, `index.html`, `src/App.css` (delete unused rules)
- Test: `src/__tests__/tokens.test.ts`

**Interfaces:** Produces CSS custom properties `--surface --surface-2 --ink --ink-soft --accent (orange) --signal (lime) --muted --line`, Tailwind theme colors `surface, surface-2, ink, ink-soft, accent, signal, muted, line`, fonts `font-display`, `font-body`, `font-mono`, utilities `border-thick`, `shadow-hard`, `bg-grid`, `bg-noise`, `focus-ring`. Old Uchiha tokens (`paper`, `blood`, …) stay until Task 16 so old components compile.

- [ ] **Step 1:** Write `tokens.test.ts` that reads `src/index.css` (`fs.readFileSync`) and asserts it contains every palette hex from Global Constraints and both `:root` and `.dark` blocks.
- [ ] **Step 2:** Run `pnpm vitest run src/__tests__/tokens.test.ts` → FAIL.
- [ ] **Step 3:** Add the new tokens, `@theme inline` mappings and utilities to `index.css` (light = ivory/charcoal, `.dark` inverted, grid/noise via CSS gradients + inline SVG data URI noise ≤ 2 KB, `:focus-visible` ring using `--accent`). Import the three `@fontsource-variable/*` packages in `main.tsx`; remove the Google Fonts `<link>`s, JP font, and set `theme-color` to `#17191B` in `index.html`; update meta description to the Agentic Frontier tagline.
- [ ] **Step 4:** Run the token test → PASS; `pnpm build` passes.
- [ ] **Step 5:** Commit `feat(theme): add agentic frontier design tokens and self-hosted fonts`.

### Task 3: Data model, Bluebird content, derived values

**Files:**
- Modify: `src/types/portfolio.ts`, `src/constants/data.ts`
- Create: `src/utils/career.ts`, `src/constants/stats.ts`
- Test: `src/constants/__tests__/data.test.ts` (update), `src/utils/__tests__/career.test.ts`, `src/constants/__tests__/stats.test.ts`

**Interfaces:**
- `type Localized<T> = Record<Lang, T>`
- `type SubMission = { id: string; title: string; summary: Localized<string>; highlights: Localized<string[]>; stack: string[]; scale: Localized<string>; url?: string }`
- `Experience` gains optional `id?: string; current?: boolean; summary?: Localized<string>; stack?: string[]; missions?: SubMission[]`. Existing fields untouched.
- `Profile` gains `careerStart: string` (`"2019-01"`).
- `type Metric = { id: string; label: Localized<string>; context?: Localized<string> } & ({ kind: "counter"; value: number; prefix?: string; suffix?: string } | { kind: "text"; text: string })`
- `getYearsOfExperience(careerStart: string, now?: Date): number` (full years, floor) in `utils/career.ts`.
- `export const METRICS: Metric[]` in `constants/stats.ts`.

- [ ] **Step 1: Failing tests.** `career.test.ts`: `getYearsOfExperience("2019-01", new Date("2026-12-03"))` → `7`; `("2019-01", new Date("2019-06-01"))` → `0`. `data.test.ts`: first experience company is "Bluebird Group", `current === true`, has exactly 6 `missions` whose ids are `area-management, iam-rbac, reservation-web, finance, personalia, automate-deploy`, every mission has non-empty `id`/`en` for summary, highlights and scale; Telkom `periodEn === "Nov 2020 - Oct 2025"` and not current; no string anywhere in `DATA` contains "hapus sebelum dipublikasikan" or "delete before publishing"; reservation mission `url === "https://reservation.bluebirdgroup.com/id/car-rental"`. `stats.test.ts`: counters include values 1400, 17, 6, 4458, 601 with prefix `"~"` on 1400; text metrics include `"30–40%"`, `">80%"`, `"15–25 pts"`; every metric has `label.id` and `label.en`; no `kind:"counter"` carries a decimal or range.
- [ ] **Step 2:** Run the three test files → FAIL.
- [ ] **Step 3:** Implement types, `career.ts`, `stats.ts`. In `data.ts` insert the Bluebird experience at index 0 using the "Lengkap/Portfolio" text, Tech stack and Scale lines from the two markdown files (ID from the `.md`, EN from the `.en.md`; trim only for UI fit, never add claims; Automate Deploy and Personalia (5a/5b merged into one mission) included); set Telkom end date; add `careerStart`; merge new skills into existing groups and add one group `"Security & Auth"` (`OAuth 2.0 / OIDC (PKCE)`, `RBAC`): Frontend += `Vite`, `TanStack Query`, `Micro Frontends`; Testing & Docs += `Vitest`, `MSW`, `SonarQube`; DevOps & Quality += `Kubernetes`, `ArgoCD`, `Nx`, `Biome`.
- [ ] **Step 4:** Run tests → PASS (also `pnpm exec tsc -b`).
- [ ] **Step 5:** Commit `feat(data): add Bluebird missions, metrics and career helpers`.

### Task 4: Dictionary additions (ID + EN)

**Files:**
- Modify: `src/constants/dictionary.ts`
- Test: `src/constants/__tests__/dictionary.test.ts` (update)

**Interfaces:** Produces new keys on `DICT[lang]`: `sections.{hero,operator,arsenal,missions,archives,records,connect}.{code,title,subtitle}` (e.g. code `"01"`, title "Mission Control" / "Operator Profile" / "Engineering Arsenal" / "Career Missions" / "Mission Archives" / "Performance Records" / "Establish Connection"), `nav2.{operator,arsenal,missions,archives,records,connect}`, `hero2.{tagline,intro,ctaProjects,ctaContact,status[],scrollHint,skipBoot}`, `boot.lines[]`, `operator2.*`, `arsenal2.{categories: Record<ArsenalCategoryId,string>}`, `missions2.{present,expand,collapse,stack,scale,visit}`, `archives2.*`, `records2.*`, `connect2.{headline,body,email,copy,copied}`, `a11y.{skipToContent,toggleTheme,toggleLang,openMenu,closeMenu}`. Tagline value `"I DON'T JUST WRITE CODE. I ORCHESTRATE INTELLIGENCE."` in both languages. `Dictionary` type unchanged (`typeof DICT.id`).

- [ ] **Step 1:** Extend the existing parity test: `id` and `en` have identical key trees for all new keys (recursive), no empty strings, tagline exact.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Add keys (ID and EN). Keep old keys.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(i18n): add agentic frontier dictionary keys`.

### Task 5: Context hooks and capability detection

**Files:**
- Create: `src/hooks/useLang.tsx`, `useTheme.tsx`, `useModals.tsx`, `useActiveSection.ts`, `useMediaQuery.ts`, `useLenis.ts`, `src/utils/capabilities.ts`, `src/constants/sections.ts`
- Test: `src/hooks/__tests__/useLang.test.tsx`, `useTheme.test.tsx`, `useActiveSection.test.tsx`, `src/utils/__tests__/capabilities.test.ts`, `src/constants/__tests__/sections.test.ts`

**Interfaces:**
- `constants/sections.ts`: `type SectionId = "hero"|"operator"|"arsenal"|"missions"|"archives"|"records"|"connect"`; `SECTION_ORDER: readonly SectionId[]`; `NAV_SECTIONS: readonly SectionId[]` (all except hero and connect); `LEGACY_HASH_TARGETS: Record<string, SectionId>` (`"#/about"→"operator"`, `"#/skills"→"arsenal"`, `"#/experience"→"missions"`, `"#/projects"→"archives"`); `resolveLegacyHash(hash: string): SectionId | null`.
- `useLang`: `LangProvider`, `useLang(): { lang: Lang; setLang(l: Lang): void; t: Dictionary }`; sets `document.documentElement.lang`.
- `useTheme`: `ThemeProvider`, `useTheme(): { isDark: boolean; toggle(): void }`; toggles `dark` class on `<html>`; initial value from `prefers-color-scheme`.
- `useModals`: `ModalsProvider`, `useModals(): { project: Project|null; cert: Certification|null; contactOpen: boolean; openProject(p); openCert(c); openContact(); closeAll() }`.
- `useActiveSection(ids: readonly SectionId[]): SectionId | null` (IntersectionObserver, rootMargin `-40% 0px -55% 0px`).
- `useMediaQuery(query: string): boolean`.
- `useLenis(enabled: boolean): void` (creates/destroys Lenis, rAF loop, no-op when disabled).
- `utils/capabilities.ts`: `type Env = { webgl: boolean; reducedMotion: boolean; coarsePointer: boolean; width: number; cores?: number; memory?: number }`; `canRender3D(env: Env): boolean`; `detectEnv(): Env`.

- [ ] **Step 1: Failing tests.** `capabilities.test.ts` table: all-good desktop → `true`; `webgl:false` → `false`; `reducedMotion:true` → `false`; `coarsePointer:true,width:390` → `false`; `coarsePointer:true,width:1024` → `true`; `cores:4` → `false`; `memory:4` → `false`; `cores:8,memory:8` → `true`. `sections.test.ts`: `resolveLegacyHash("#/about")==="operator"`, `("#/projects")==="archives"`, `("#/unknown")===null`, `("")===null`. `useLang`: `setLang("en")` flips `t.nav.about` text and `document.documentElement.lang`. `useTheme`: `toggle()` adds/removes `dark` on `<html>`. `useActiveSection`: with a mocked IntersectionObserver firing for `missions`, returns `"missions"`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Lenis: `new Lenis({ duration: 1.1 })`, `requestAnimationFrame` loop, `destroy()` on cleanup.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(hooks): add lang/theme/modal contexts, section tracking and capability detection`.

### Task 6: Motion module and ui primitives

**Files:**
- Create: `src/motion/variants.ts`, `src/motion/easing.ts`, `src/components/ui/{SplitText,Counter,TiltCard,MagneticButton,Tag,StatusDot,SectionShell,Reveal}.tsx`, `src/hooks/usePrefersReducedMotion.ts`
- Test: `src/components/ui/__tests__/Counter.test.tsx`, `SplitText.test.tsx`, `SectionShell.test.tsx`, `MagneticButton.test.tsx`, `src/motion/__tests__/variants.test.ts`

**Interfaces:**
- `variants.ts`: `fadeUp`, `stagger(delay?: number)`, `maskReveal`, `EASE_OUT: [number,number,number,number]` (cubic-bezier `[0.22, 1, 0.36, 1]`).
- `usePrefersReducedMotion(): boolean`.
- `<SplitText text: string; by?: "word"|"char"; as?: "h1"|"h2"|"p"|"span"; className?; delay?: number />` — renders the full text once in an `aria-label` wrapper with per-token `aria-hidden` spans.
- `<Counter value: number; prefix?: string; suffix?: string; duration?: number />` — counts on first view; reduced motion renders `prefix+value+suffix` immediately; locale-formatted (`toLocaleString("en-US")`).
- `<TiltCard max?: number; children; className? />` — pointer-based 3D tilt, disabled for coarse pointer/reduced motion.
- `<MagneticButton as?: "a"|"button"; strength?: number; ...props />` — translate toward pointer, disabled for coarse/reduced motion.
- `<Tag>`, `<StatusDot status: "online"|"idle" label: string />`, `<Reveal>` (scroll fade/slide, `once`).
- `<SectionShell id: SectionId; code: string; title: string; subtitle?: string; children />` — `<section id aria-labelledby>` with numbered label, mono metadata strip, `h2`.

- [ ] **Step 1: Failing tests.** Counter: reduced motion (mock `matchMedia` to match) → `"~1,400"` for `{value:1400,prefix:"~"}` immediately. SplitText: `getByLabelText("I ORCHESTRATE")` exists and per-word spans are `aria-hidden`. SectionShell: renders `<section id="missions">` labelled by an `h2` with the given title and shows code `"04"`. MagneticButton: renders an anchor with `href` when `as="a"`; focusable; no transform style set when reduced motion. variants: `stagger(0.1).show.transition.staggerChildren === 0.1`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement with framer-motion (`useInView`, `useMotionValue`, `useSpring`); keep animations to transform/opacity.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(ui): add motion module and shared ui primitives`.

### Task 7: Layout — Navbar, Footer, Cursor, legacy hash handling

**Files:**
- Create: `src/components/layout/{Navbar,Footer,Cursor,SkipLink,LegacyHashRedirect}.tsx`
- Test: `src/components/layout/__tests__/Navbar.test.tsx`, `LegacyHashRedirect.test.tsx`

**Interfaces:**
- Consumes: `useLang`, `useTheme`, `useModals`, `useActiveSection`, `NAV_SECTIONS`, `resolveLegacyHash`.
- `<Navbar />` (no props): nav landmark `aria-label` from `t.a11y`, anchor links `href="#<id>"` for `NAV_SECTIONS`, active item has `aria-current="true"`, Lang and Theme toggle buttons (`aria-pressed`), Contact CTA (`href="#connect"`), mobile menu button (`aria-expanded`) with Esc to close.
- `<LegacyHashRedirect />`: on mount and `hashchange`, if `resolveLegacyHash(location.hash)` is a section, `history.replaceState(null, "", "#"+id)` and `scrollIntoView`.
- `<Cursor />`: renders nothing for coarse pointer or reduced motion; otherwise a lightweight dot/ring following the pointer with `pointer-events-none`, grows over `[data-cursor="hover"]`.

- [ ] **Step 1: Failing tests.** Navbar: links count equals `NAV_SECTIONS.length`; active link (mock `useActiveSection`) has `aria-current`; clicking Theme toggle calls toggle; language toggle changes visible label to ID; mobile menu opens (`aria-expanded="true"`) and closes on Escape. LegacyHashRedirect: with `location.hash="#/projects"` it calls `scrollIntoView` on `#archives` and replaces hash to `#archives`; unknown hash does nothing.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Footer keeps profile contact links (email, LinkedIn, GitHub, website, WhatsApp) using existing icon components.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(layout): add navbar, footer, cursor and legacy hash redirect`.

### Task 8: Hero section and boot sequence

**Files:**
- Create: `src/components/sections/hero/{HeroSection,BootSequence,StatusPanel,OrbitalDecor}.tsx`, `src/components/three/CoreFallback.tsx`
- Test: `src/components/sections/hero/__tests__/HeroSection.test.tsx`, `BootSequence.test.tsx`

**Interfaces:**
- `<BootSequence onDone: () => void />`: shows `t.boot.lines` progressively (~1.5 s total), Skip button, sets `sessionStorage["af:booted"]="1"`, calls `onDone` once; renders null and calls `onDone` immediately if already booted or reduced motion.
- `<HeroSection />`: `<section id="hero">`; `h1` via SplitText with the exact tagline; intro, personal title ("Frontend Engineer"); status indicators (StatusDot) from `t.hero2.status`; primary CTA `a[href="#archives"]`, secondary CTA `a[href="#connect"]`; renders `<CoreFallback />` always as the paint-time placeholder and the lazy `IntelligenceCore` (Task 9) is wired in Task 9.
- `<CoreFallback />`: static SVG/CSS core (concentric rings + gradient sphere), `role="img"` with `aria-label`.

- [ ] **Step 1: Failing tests.** Hero: `h1` accessible name equals the tagline; both CTAs have correct hrefs; headline is in the DOM before boot finishes (content never gated). Boot: with `sessionStorage` set, `onDone` called once and nothing rendered; without it, Skip click calls `onDone` and sets the storage key; with fake timers advancing 1600 ms `onDone` fires once.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement; layout asymmetric (oversized headline overlapping the core, coordinates/metadata annotations, grid + noise background).
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(hero): add mission control hero and boot sequence`.

### Task 9: 3D Intelligence Core (lazy)

**Files:**
- Create: `src/components/three/IntelligenceCore.tsx`, `src/components/three/CoreScene.tsx`, `src/components/three/useCoreEnv.ts`
- Modify: `src/components/sections/hero/HeroSection.tsx`
- Test: `src/components/three/__tests__/useCoreEnv.test.tsx`, `src/components/sections/hero/__tests__/HeroCore.test.tsx`

**Interfaces:**
- `useCoreEnv(): { enabled: boolean }` — uses `detectEnv()` + `canRender3D`, updates on `change` of reduced-motion media query.
- `IntelligenceCore` (default export of `CoreScene.tsx`, loaded with `React.lazy` + `Suspense fallback={<CoreFallback/>}` from `IntelligenceCore.tsx`): R3F `<Canvas dpr={[1,1.5]} frameloop="demand">`; metallic icosahedron, wireframe shell, 3–5 orbiting meshes, ≤ 300 `Points`, mouse parallax, slow rotation, scroll-based camera Z; pauses when off-screen (`IntersectionObserver` toggling `frameloop`); `onCreated` handles `webglcontextlost` by calling an `onFail` prop so hero falls back.
- Hero mounts the lazy core only when `useCoreEnv().enabled`, after first paint (`requestIdleCallback` / `setTimeout 0` fallback).

- [ ] **Step 1: Failing tests.** `useCoreEnv`: with `matchMedia` reduced-motion true → `enabled === false`; with `WebGLRenderingContext` absent → false. HeroCore: when disabled, `getByRole("img")` (fallback) present and `three` canvas module is **not** imported (mock `CoreScene` with a spy that is never rendered).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement; reuse geometries/materials via `useMemo`; no postprocessing.
- [ ] **Step 4:** Run tests → PASS. Run `pnpm build` and confirm three lives in its own async chunk (`dist/assets/*` listing) and the entry chunk did not grow by the three size.
- [ ] **Step 5:** Commit `feat(three): add lazy AI intelligence core with fallbacks`.

### Task 10: Operator Profile section

**Files:**
- Create: `src/components/sections/operator/{OperatorSection,ProfileCard,CertificationGrid}.tsx`
- Test: `src/components/sections/operator/__tests__/OperatorSection.test.tsx`

**Interfaces:** Consumes `DATA.profile`, `DATA.certifications`, `useLang`, `useModals`, `getYearsOfExperience`. Renders summary for current language, years = `getYearsOfExperience(profile.careerStart)` + "+", specialization/role/education/certs labels from `t.operator2`, location; certifications as buttons that call `openCert(cert)`.

- [ ] **Step 1: Failing tests.** Shows `"7+"` years (mock system time `2026-12-03`); summary text switches with language; clicking a certification calls `openCert` with that cert; certifications are `button`s reachable by keyboard.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement ("classified operator profile" character sheet: ID-card block, tech labels, large numerals). **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(operator): add operator profile section`.

### Task 11: Engineering Arsenal section

**Files:**
- Create: `src/components/sections/arsenal/{ArsenalSection,ToolCard}.tsx`, `src/utils/arsenal.ts`
- Test: `src/utils/__tests__/arsenal.test.ts`, `src/components/sections/arsenal/__tests__/ArsenalSection.test.tsx`

**Interfaces:**
- `type ArsenalCategoryId = "frontend"|"backend"|"infra"|"quality"|"tools"`.
- `groupSkills(skills: SkillsMap): { id: ArsenalCategoryId; items: string[] }[]` — mapping: Frontend, UI & Styling, State Management → frontend; Backend → backend; DevOps & Quality, Security & Auth → infra; Testing & Docs, Performance & SEO → quality; Tools → tools. Empty categories omitted; item order preserved; no duplicates; unknown group keys fall into `tools`.
- `<ToolCard name: string />` uses `getTechIcon(name)` with a mono-initial fallback tile; hover and focus states; animated indicator is decorative (`aria-hidden`).

- [ ] **Step 1: Failing tests.** `groupSkills(DATA.skills)` returns the 5 ids in order frontend, backend, infra, quality, tools; no category named AI; total items equals total unique input items; unknown key `"Weird"` lands in `tools`. Section renders one heading per category using `t.arsenal2.categories`, no element with `role="progressbar"`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(arsenal): add categorized engineering arsenal`.

### Task 12: Career Missions section

**Files:**
- Create: `src/components/sections/missions/{MissionsSection,MissionCard,SubMissionPanel}.tsx`
- Test: `src/components/sections/missions/__tests__/MissionsSection.test.tsx`

**Interfaces:** Consumes `DATA.experiences`, `useLang`. Vertical timeline, one card per experience (period via `periodId/periodEn`, role, location, highlights, `stack`, `summary`). `current` experience shows an active status badge. If `missions?.length`, show an expand `button[aria-expanded][aria-controls]`; each sub-mission panel shows title, summary, highlights, `stack` tags, `scale`, and a link only when `url` exists. Sub-mission visuals are typographic "blueprint" blocks (number + mono metadata), no screenshots.

- [ ] **Step 1: Failing tests.** Bluebird card is first and has 6 sub-missions hidden initially; clicking its expand button toggles `aria-expanded` and reveals `Area Management`; Space/Enter on the button toggles (user-event keyboard); Telkom card has no expand button; reservation mission shows a link to `https://reservation.bluebirdgroup.com/id/car-rental` with `rel="noopener noreferrer"`; period for Telkom in EN reads `Nov 2020 - Oct 2025`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(missions): add career missions timeline with sub-missions`.

### Task 13: Mission Archives section and project modal

**Files:**
- Create: `src/components/sections/archives/{ArchivesSection,DossierCard}.tsx`
- Move/modify: `src/components/ProjectModal.tsx` → `src/components/modals/ProjectModal.tsx`, same for `CertificationModal.tsx`, `ContactModal.tsx` (restyled, props now minimal: `onClose` plus data; read `t`/`lang` from `useLang`). Move their tests alongside and update imports.
- Test: `src/components/sections/archives/__tests__/ArchivesSection.test.tsx`, updated modal tests

**Interfaces:** `<DossierCard project: Project />` inside `TiltCard`, image with parallax (framer `useScroll`/`useTransform`, transform only), tags, description by language, button "open" calls `useModals().openProject(project)`. Modal: focus trapped, Esc and backdrop close, returns focus to trigger, image carousel preserved. Demo link rendered only if `demoUrl !== "#"` and starts with `http`.

- [ ] **Step 1: Failing tests.** 6 dossier cards render; clicking one calls `openProject`; project with `demoUrl:"#"` has no "live" link anywhere (card or modal); Esc closes the modal; existing ContactModal/CertificationModal tests updated and green.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (use `git mv` for moved files). **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(archives): add mission dossier cards and restyle modals`.

### Task 14: Performance Records section

**Files:**
- Create: `src/components/sections/records/{RecordsSection,MetricTile,GithubChart}.tsx`
- Test: `src/components/sections/records/__tests__/RecordsSection.test.tsx`

**Interfaces:** Consumes `METRICS`, `DATA.profile.githubUsername`. Counter metrics use `<Counter>`; text metrics render large static type; each tile shows `label` and `context` in current language. `GithubChart` keeps the existing `ghchart.rshah.org` image with `alt = t.experience.githubContributionChart`, `loading="lazy"`, explicit width/height.

- [ ] **Step 1: Failing tests.** Every `METRICS` entry renders its label; counter tiles show final value under reduced motion; text tiles never mount a `Counter`; chart `img` has alt, `loading="lazy"` and the username in `src`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(records): add performance records with real metrics`.

### Task 15: Establish Connection section

**Files:**
- Create: `src/components/sections/connect/{ConnectSection,CopyEmailButton}.tsx`
- Delete later (Task 16): `FloatingWhatsApp.tsx` moves to `components/layout/FloatingWhatsApp.tsx` now (restyled)
- Test: `src/components/sections/connect/__tests__/ConnectSection.test.tsx`

**Interfaces:** Large headline via SplitText (`t.connect2.headline`), CTA MagneticButton calls `useModals().openContact()`; links: `mailto:` email, LinkedIn, GitHub, website, WhatsApp (`https://wa.me/<wa>`), all `target="_blank" rel="noopener noreferrer"` except `mailto`. `CopyEmailButton` copies the email via `navigator.clipboard.writeText`, announces `t.connect2.copied` in an `aria-live="polite"` region, and does not throw if clipboard is unavailable.

- [ ] **Step 1: Failing tests.** All five contact links present with correct hrefs from `DATA.profile`; CTA click calls `openContact`; copy button calls `writeText` with the email and shows copied text; with `navigator.clipboard` undefined click does not throw.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(connect): add establish connection section`.

### Task 16: App assembly, cleanup, router removal

**Files:**
- Modify: `src/App.tsx`, `src/main.tsx`, `src/constants/dictionary.ts`, `src/constants/index.ts`, `src/index.css`, `src/__tests__/App.test.tsx`, `package.json`
- Delete: `src/pages/*`, `src/components/{AboutSection,EducationCertSection,ExperienceSection,GithubSection,HeroSection,Navbar,Footer,NextPageLink,PageHeader,PageTransition,ProjectsSection,SectionHeading,SkillsSection}.tsx`, `src/components/uchiha/*`, `src/components/__tests__/{Navbar,SectionHeading,Uchiha}.test.tsx`, `src/utils/motionVariants.ts` (+test), `src/constants/routes.ts` (+test), old Uchiha tokens/utilities and keyframes in `index.css`, old dictionary keys (`home`, `itachi`, `pages`, `about`, `skills`, `experience.*` strings no longer used), `react-router` dependency.
- Test: `src/__tests__/App.test.tsx`

**Interfaces:** `App` = providers (`LangProvider > ThemeProvider > ModalsProvider`) + `SkipLink`, `Cursor`, `Navbar`, `main` containing the 7 sections in `SECTION_ORDER`, `Footer`, `FloatingWhatsApp`, modals via `AnimatePresence`, `LegacyHashRedirect`, `BootSequence` overlay (content not hidden under it from assistive tech: overlay `aria-hidden` removed on done), `useLenis(!reducedMotion)`. `main.tsx` drops `HashRouter`; keeps `StrictMode` and `MotionConfig reducedMotion="user"`. Non-hero sections lazy-loaded with `React.lazy` below the fold (Operator and later) with a lightweight skeleton `Suspense` fallback.

- [ ] **Step 1: Failing test (App.test.tsx rewrite).** Renders without `MemoryRouter`; has one `main`; section ids present in order; skip link first focusable; toggling language changes nav text; legacy hash `#/skills` scrolls `#arsenal` (spy `scrollIntoView`); opening contact from the Navbar CTA shows the dialog and Esc closes it; no text from removed Uchiha content (`Sharingan`, `Itachi`) in the document.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Assemble `App`, delete old files and old dictionary keys/tokens, `pnpm remove react-router`, fix imports.
- [ ] **Step 4:** Run `pnpm lint`, `pnpm exec tsc -b`, `pnpm test:run`, `pnpm build` → all PASS; entry chunk gzip ≤ baseline + ~10 KB (Lenis) and the three chunk is async.
- [ ] **Step 5:** Commit `refactor(app): assemble single-page agentic frontier and remove legacy theme/router`.

### Task 17: QA, performance, docs

**Files:**
- Modify: `docs/DEVELOPMENT_STATUS.md`, `README.md`, `index.html` meta (title/description/OG), fixes found
- Create: `docs/superpowers/plans/qa-report.md`

- [ ] **Step 1:** Run `pnpm build && pnpm preview`; with the `run` skill/browser check each section at 1440, 1024, 768 and 390 px in light and dark: no horizontal scroll, readable type, mobile layout reorganized (not just shrunk), 3D falls back on mobile emulation.
- [ ] **Step 2:** Keyboard pass: Tab through skip link, nav, every section interactive element, modals (focus trap/return), mission expand; visible focus everywhere. Reduced-motion pass (emulate): no boot, no Lenis, no cursor, counters final.
- [ ] **Step 3:** Lighthouse mobile on `vite preview`: record Performance (target ≥ 85) and Accessibility (target ≥ 95) in `qa-report.md`; fix regressions (font `font-display: swap`, image dimensions, lazy chunks, LCP = hero headline).
- [ ] **Step 4:** Update `DEVELOPMENT_STATUS.md` (stack, new folder structure, sections, deps, how 3D fallback works) and README screenshots/description; remove references to Uchiha and routes.
- [ ] **Step 5:** Final `pnpm lint && pnpm exec tsc -b && pnpm test:coverage` (coverage ≥ baseline) and `pnpm build`; commit `docs: update status and QA report for agentic frontier redesign`.

---

## Self-review notes

- Spec coverage: §1–2 goals → Tasks 2,8–16; §3 constraints → Global Constraints + Task 1/16; §6.1 → Task 2; §6.2 → Tasks 7,10–16; §6.3 → Tasks 6,8,9; §6.4 data/metrics → Task 3,14; §6.5 structure/contexts → Tasks 5–7,16; §7 acceptance → Tasks 1,9,16,17; §8/8b calls → Global Constraints, Tasks 3,9,13,16.
- Years-of-experience: derived "7+" (from Jan 2019) differs from the existing summary text "5+ years" — summary strings are left untouched; flag to the user.
