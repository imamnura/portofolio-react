import { motion } from "framer-motion";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";
import { popIn } from "../../../motion/variants";
import { groupSkills } from "../../../utils/arsenal";
import { Reveal } from "../../ui/Reveal";
import { SectionShell } from "../../ui/SectionShell";
import { ToolCard } from "./ToolCard";

const GROUPS = groupSkills(DATA.skills);

export function ArsenalSection() {
  const { t } = useLang();
  const s = t.sections.arsenal;
  const reduced = usePrefersReducedMotion();
  // Tool chips pop in one after another the first time their row scrolls into view.
  const List = reduced ? "ul" : motion.ul;
  const listProps = reduced
    ? {}
    : {
        variants: popIn.container,
        initial: "hidden" as const,
        whileInView: "show" as const,
        viewport: { once: true, margin: "-10% 0px" },
      };
  return (
    <SectionShell id="arsenal" code={s.code} title={s.title} subtitle={s.subtitle}>
      <p className="mb-8 max-w-prose text-ink-soft">{t.arsenal2.hint}</p>
      <div className="divide-y-2 divide-ink border-y-2 border-ink">
        {GROUPS.map(({ id, items }) => (
          <Reveal key={id}>
            <section
              aria-labelledby={`arsenal-${id}`}
              className="grid gap-3 py-5 md:grid-cols-[10rem_1fr] md:gap-8"
            >
              <h3
                id={`arsenal-${id}`}
                className="font-display text-base font-bold uppercase tracking-wide text-ink md:pt-1.5"
              >
                {t.arsenal2.categories[id]}
              </h3>
              <List className="m-0 flex list-none flex-wrap gap-2 p-0" {...listProps}>
                {items.map((name) => (
                  <ToolCard key={name} name={name} />
                ))}
              </List>
            </section>
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
