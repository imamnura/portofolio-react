import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { Reveal } from "../../ui/Reveal";
import { SectionShell } from "../../ui/SectionShell";
import { DossierCard } from "./DossierCard";

/** Asymmetric 12-column rhythm on large screens (wide, narrow / narrow, wide ...). */
const SPANS = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-16",
  "lg:col-span-5",
  "lg:col-span-7 lg:mt-16",
];

export function ArchivesSection() {
  const { t } = useLang();
  const { code, title, subtitle } = t.sections.archives;

  return (
    <SectionShell id="archives" code={code} title={title} subtitle={subtitle}>
      <ul className="grid list-none grid-cols-1 gap-8 p-0 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
        {DATA.projects.map((project, index) => (
          <li key={project.title} className={SPANS[index % SPANS.length]}>
            <Reveal className="h-full" delay={(index % 2) * 0.08}>
              <DossierCard project={project} index={index} />
            </Reveal>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
