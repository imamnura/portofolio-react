import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { groupSkills } from "../../../utils/arsenal";
import { Reveal } from "../../ui/Reveal";
import { SectionShell } from "../../ui/SectionShell";
import { ToolCard } from "./ToolCard";

const GROUPS = groupSkills(DATA.skills);

export function ArsenalSection() {
  const { t } = useLang();
  const s = t.sections.arsenal;
  return (
    <SectionShell id="arsenal" code={s.code} title={s.title} subtitle={s.subtitle}>
      <p className="mb-8 max-w-prose text-ink-soft">{t.arsenal2.hint}</p>
      <div className="grid gap-8 md:grid-cols-2">
        {GROUPS.map(({ id, items }) => (
          <Reveal key={id}>
            <section aria-labelledby={`arsenal-${id}`} className="border-thick bg-surface-2 p-4">
              <h3
                id={`arsenal-${id}`}
                className="mb-4 font-display text-lg font-bold uppercase tracking-wide text-ink"
              >
                {t.arsenal2.categories[id]}
              </h3>
              {/* Two tool columns only where a group is wide enough: at md the groups sit side by side
                  (~330 px each), so the tools stack, else names like "TypeScript" overflow. */}
              <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                {items.map((name) => (
                  <ToolCard key={name} name={name} />
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
