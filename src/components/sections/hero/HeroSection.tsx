import { motion, type Variants } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { EASE_OUT } from "../../../motion/easing";
import { MagneticButton } from "../../ui/MagneticButton";
import { StatusDot } from "../../ui/StatusDot";
import { HeroCodeWindow } from "./HeroCodeWindow";
import { HeroName } from "./HeroName";
import { HeroTagline } from "./HeroTagline";

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE_OUT, delay },
  }),
};

const ctaBase =
  "focus-ring group inline-flex min-h-12 items-center gap-3 border-thick px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.15em] sm:px-6 sm:text-sm";

/**
 * The first screen: name, role, a one-line pitch and two actions on the left; a code-editor card
 * that summarises the profile on the right. Everything is rendered at once (no boot overlay).
 */
export function HeroSection() {
  const { t } = useLang();
  const reduced = usePrefersReducedMotion();
  // Remount the reveals when Motion is switched on, so the visitor sees the effect at once.
  const replay = reduced ? "still" : "moving";

  const enter = (delay = 0) =>
    reduced
      ? {}
      : {
          variants: rise,
          custom: delay,
          initial: "hidden" as const,
          animate: "show" as const,
        };

  return (
    <section
      id="hero"
      aria-label={t.sections.hero.title}
      className="relative isolate overflow-hidden bg-surface pt-16 text-ink"
    >
      {/* Static grid, faded towards the edges. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_70%_40%,black_20%,transparent_72%)]"
      />

      <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-7xl flex-col px-4 pt-8 pb-6 sm:px-6 lg:px-8">
        <div className="grid flex-1 grid-cols-1 content-center gap-y-14 lg:grid-cols-12 lg:items-center lg:gap-x-10">
          <div className="relative z-10 lg:col-span-7">
            <motion.p
              className="mb-6 inline-block border-thick bg-surface px-3 py-1.5"
              {...enter(0.05)}
            >
              <StatusDot status="online" label={t.connect2.status} />
            </motion.p>
            {/* The name is the h1 and the dominant element. */}
            <HeroName
              key={replay}
              name={DATA.profile.name}
              delay={0.1}
              className="font-display text-[clamp(3.25rem,15vw,5.75rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-ink sm:text-[clamp(5rem,13vw,7.5rem)] lg:text-[clamp(5rem,8vw,9rem)]"
            />
            <motion.p
              data-hero-role
              className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs font-bold uppercase tracking-[0.3em] text-ink sm:mt-5 sm:text-sm"
              {...enter(0.3)}
            >
              <span aria-hidden="true" className="h-3 w-3 border-2 border-ink bg-accent" />
              <span>{t.hero2.title}</span>
            </motion.p>
            <motion.div {...enter(0.45)}>
              <HeroTagline
                key={replay}
                text={t.hero2.tagline}
                delay={0.55}
                className="mt-6 max-w-[24ch] font-display text-[clamp(1.375rem,1rem+2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ink sm:mt-8"
              />
            </motion.div>
            <motion.div className="mt-8" {...enter(0.65)}>
              <p className="max-w-md border-l-[3px] border-ink pl-4 text-base leading-relaxed text-ink-soft sm:text-lg">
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
          </div>

          <motion.div className="relative z-10 pr-3 sm:pr-4 lg:col-span-5" {...enter(0.5)}>
            <HeroCodeWindow />
          </motion.div>
        </div>

        <motion.div
          className="mt-10 flex items-center border-t-2 border-ink pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft"
          {...enter(0.9)}
        >
          <a href="#operator" className="focus-ring inline-flex items-center gap-3 py-1 text-ink">
            <span className="inline-flex h-8 w-8 items-center justify-center border-2 border-ink">
              <ArrowDown size={14} aria-hidden="true" className="motion-on:animate-bounce" />
            </span>
            {t.hero2.scrollHint}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
