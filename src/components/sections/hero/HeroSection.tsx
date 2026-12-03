import { motion, type Variants } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../../motion/easing";
import { CoreFallback } from "../../three/CoreFallback";
import { MagneticButton } from "../../ui/MagneticButton";
import { HeroName } from "./HeroName";
import { HeroTagline } from "./HeroTagline";
import { OrbitalDecor } from "./OrbitalDecor";
import { StatusPanel } from "./StatusPanel";

type HeroSectionProps = {
  /**
   * False while the boot overlay is playing; defaults to true. Secondary elements (strip, role,
   * tagline, core, intro, CTAs, status) stay at opacity 0 until it is true, and the name (h1)
   * replays its reveal when it flips. The name itself is never held back.
   *
   * Contract: a parent that passes `ready` must initialise it with `shouldSkipBoot()` (from
   * ./BootSequence) and set it true in BootSequence's `onDone`, e.g.
   * `const [booted, setBooted] = useState(shouldSkipBoot);`
   * `<BootSequence onDone={() => setBooted(true)} /> <HeroSection ready={booted} />`.
   * Never pass false without a mounted BootSequence, or the content stays hidden.
   */
  ready?: boolean;
  /**
   * Core visual for the hero's core slot, normally `<IntelligenceCore />` (lazy WebGL scene over
   * its own static CoreFallback). It replaces the built-in fallback, so the node must render its
   * own fallback. Omitted: the static CoreFallback is shown.
   */
  core?: ReactNode;
};

/** Navy in both themes: the only surface where cyan signal text is allowed. */
const DARK_PANEL = "bg-ink text-surface dark:bg-surface-2 dark:text-ink";

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE_OUT, delay },
  }),
};

const coreIn: Variants = {
  hidden: { opacity: 0, scale: 0.86 },
  show: (delay = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 1.2, ease: EASE_OUT, delay },
  }),
};

const gridIn: Variants = {
  hidden: { opacity: 0, scale: 1.06 },
  show: (delay = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 1.4, ease: EASE_OUT, delay },
  }),
};

const ctaBase =
  "focus-ring group inline-flex min-h-12 items-center gap-3 border-thick px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.15em] sm:px-6 sm:text-sm";

export function HeroSection({ ready = true, core }: HeroSectionProps) {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();

  const enter = (variants: Variants, delay = 0) =>
    reduced
      ? {}
      : {
          variants,
          custom: delay,
          initial: "hidden" as const,
          animate: ready ? "show" : "hidden",
        };

  return (
    <section
      id="hero"
      aria-label={t.sections.hero.title}
      className="relative isolate overflow-hidden bg-surface pt-16 text-ink"
    >
      {/* Background: technical grid (faded towards the edges) + noise. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_68%_42%,black_30%,transparent_78%)]"
        {...enter(gridIn)}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-noise opacity-[0.07]"
      />
      {/* Oversized outline numeral */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.18em] -left-[0.04em] -z-10 select-none font-display text-[clamp(12rem,34vw,30rem)] font-extrabold leading-none text-transparent [-webkit-text-stroke:1.5px_var(--line)]"
      >
        01
      </div>
      {/* Vertical sector label (wide screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 hidden -translate-y-1/2 rotate-180 font-mono text-[10px] uppercase tracking-[0.4em] text-ink-soft [writing-mode:vertical-rl] 2xl:block"
      >
        SECTOR 01 / {t.sections.hero.title}
      </div>

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col px-4 pt-6 pb-6 sm:px-6 lg:px-8 lg:pt-8">
        {/* Metadata strip (decorative: the section name is already the region label). */}
        <motion.div
          aria-hidden="true"
          className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft"
          {...enter(rise, 0.05)}
        >
          <span className="border-thick bg-accent px-2 py-0.5 text-on-accent">
            {t.sections.hero.code}
          </span>
          <span className="text-ink">{t.sections.hero.title}</span>
          <span className="h-0.5 min-w-6 flex-1 bg-line" />
          <span className="hidden md:inline">LAT -6.2088 / LON 106.8456</span>
          <span className="hidden sm:inline">SEC/hero</span>
        </motion.div>

        {/*
          Composition. Mobile/tablet: stacked (name, role, tagline, core, intro + CTAs, status).
          Large screens: the name block sits left of the core, intro + CTAs below it and the
          status panel overlaps the core's lower-right corner.
        */}
        <div className="relative mt-8 grid grid-cols-1 gap-y-8 lg:mt-4 lg:flex-1 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:content-center lg:gap-x-6 lg:gap-y-10">
          <div className="relative z-10 lg:col-start-1 lg:col-end-11 lg:row-start-1 lg:self-end">
            {/* The name is the h1 and the dominant element; it is never hidden, only revealed. */}
            <HeroName
              key={ready ? "live" : "standby"}
              name={DATA.profile.name}
              delay={0.1}
              className="font-display text-[clamp(3.25rem,15vw,5.75rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-ink [text-shadow:3px_3px_0_var(--surface)] sm:text-[clamp(5rem,13vw,7.5rem)] lg:text-[clamp(5.5rem,8.6vw,10rem)]"
            />
            <motion.p
              data-hero-role
              className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs font-bold uppercase tracking-[0.3em] text-ink sm:mt-5 sm:text-sm"
              {...enter(rise, 0.35)}
            >
              <span aria-hidden="true" className="h-3 w-3 border-2 border-ink bg-signal" />
              <span>{t.hero2.title}</span>
              <span aria-hidden="true" className="h-0.5 w-10 bg-ink sm:w-16" />
            </motion.p>
            {/* Secondary statement: about 45 % of the old headline size (46 px at 1440, 24 px at 390). */}
            <motion.div {...enter(rise, 0.5)}>
              <HeroTagline
                text={t.hero2.tagline}
                className="mt-6 max-w-[26ch] font-display text-[clamp(1.375rem,1rem+2.1vw,3rem)] font-bold uppercase leading-[1.04] tracking-[-0.02em] text-ink-soft [text-shadow:2px_2px_0_var(--surface)] sm:mt-8"
              />
            </motion.div>
          </div>

          {/* Core visual */}
          <motion.div
            className="relative -mt-2 mr-[-12%] ml-auto w-[min(84vw,24rem)] sm:mr-0 sm:w-[min(64vw,28rem)] lg:col-start-6 lg:col-end-13 lg:row-start-1 lg:row-end-3 lg:m-0 lg:w-[min(100%,38rem,70svh)] lg:self-center lg:justify-self-end"
            {...enter(coreIn, 0.45)}
          >
            <OrbitalDecor className="absolute -inset-[22%] -z-10" />
            <div data-core-slot className="relative aspect-square">
              {core ? (
                <div className="absolute inset-0">{core}</div>
              ) : (
                <CoreFallback className="absolute inset-0" />
              )}
            </div>
            {/* Viewport annotations */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <span className="absolute top-0 left-0 h-5 w-5 border-t-[3px] border-l-[3px] border-ink" />
              <span className="absolute top-0 right-0 h-5 w-5 border-t-[3px] border-r-[3px] border-ink" />
              <span className="absolute bottom-0 left-0 h-5 w-5 border-b-[3px] border-l-[3px] border-ink" />
              <span className="absolute right-0 bottom-0 h-5 w-5 border-r-[3px] border-b-[3px] border-ink" />
              <span
                className={`absolute -bottom-3 left-6 inline-flex items-center gap-2 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.2em] lg:-top-3 lg:right-6 lg:bottom-auto lg:left-auto ${DARK_PANEL}`}
              >
                <span className="h-1.5 w-1.5 bg-signal motion-safe:animate-pulse" />
                CORE/AF-01
              </span>
              <span className="absolute right-2 bottom-8 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft [writing-mode:vertical-rl] sm:block">
                {"Ø 0.618 / θ 23.4°"}
              </span>
            </div>
          </motion.div>

          {/* Intro + CTAs */}
          <motion.div
            className="relative z-10 lg:col-start-1 lg:col-end-7 lg:row-start-2 lg:self-start"
            {...enter(rise, 0.7)}
          >
            {/*
              Below sm the floating WhatsApp button (56 px + 16 px inset) sits over the end of
              these lines on first view, so the text keeps a right-hand lane clear of it.
            */}
            <p className="max-w-md border-l-[3px] border-ink pr-[4.5rem] pl-4 text-base leading-relaxed text-ink-soft sm:pr-0 sm:text-lg">
              {t.hero2.intro}
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <MagneticButton
                as="a"
                href="#archives"
                className={`${ctaBase} bg-accent text-on-accent shadow-hard transition-[translate] duration-150 active:translate-x-1 active:translate-y-1`}
              >
                <span>{t.hero2.ctaProjects}</span>
                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </MagneticButton>
              <MagneticButton
                as="a"
                href="#connect"
                strength={0.18}
                className={`${ctaBase} bg-surface text-ink transition-colors hover:bg-ink hover:text-surface`}
              >
                <span>{t.hero2.ctaContact}</span>
              </MagneticButton>
            </div>
          </motion.div>

          {/* Status readout */}
          <motion.div
            className="relative z-10 sm:max-w-sm lg:col-start-9 lg:col-end-13 lg:row-start-2 lg:max-w-none lg:self-end lg:justify-self-end lg:w-full xl:col-start-10"
            {...enter(rise, 0.9)}
          >
            <StatusPanel items={t.hero2.status} />
          </motion.div>
        </div>

        {/* Footer strip: scroll hint + decorative coordinates (right padding keeps them clear of
            the floating WhatsApp button when the strip sits at the bottom of the viewport). */}
        <motion.div
          className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft sm:pr-[5.5rem]"
          {...enter(rise, 1.05)}
        >
          <a href="#operator" className="focus-ring inline-flex items-center gap-3 py-1 text-ink">
            <span className="inline-flex h-8 w-8 items-center justify-center border-2 border-ink">
              <ArrowDown size={14} aria-hidden="true" className="motion-safe:animate-bounce" />
            </span>
            {t.hero2.scrollHint}
          </a>
          <span aria-hidden="true" className="hidden md:inline">
            GRID 01 / SIGNAL
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            {"06°12'S / 106°50'E"}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
