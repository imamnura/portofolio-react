import { GraduationCap, MapPin } from "lucide-react";
import { DATA } from "../../../constants";
import { useLang } from "../../../hooks/useLang";
import { getYearsOfExperience } from "../../../utils/career";
import { Reveal } from "../../ui/Reveal";
import { Tag } from "../../ui/Tag";
import { TiltCard } from "../../ui/TiltCard";

function formatRange(start: string, end: string, lang: "id" | "en") {
  const fmt = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const f = (ym: string) => fmt.format(new Date(`${ym}-01T00:00:00Z`));
  return `${f(start)} - ${f(end)}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t-2 border-line pt-3">
      <dt className="font-mono text-xs uppercase tracking-widest text-ink-soft">{label}</dt>
      <dd className="mt-1 text-ink">{children}</dd>
    </div>
  );
}

export function ProfileCard() {
  const { t, lang } = useLang();
  const { profile, experiences, education } = DATA;
  const current = experiences.find((e) => e.current) ?? experiences[0];
  const years = getYearsOfExperience(profile.careerStart);

  return (
    <TiltCard>
      <article aria-label={t.operator2.dossier} className="border-thick bg-surface-2 shadow-hard">
        <header className="flex items-center justify-between gap-3 border-b-2 border-ink bg-ink px-4 py-2 font-mono text-xs uppercase tracking-widest text-surface">
          <span>{t.operator2.dossier}</span>
          <span aria-hidden="true">ID/{profile.name.split(" ")[0].toUpperCase()}</span>
        </header>
        <div className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:p-6">
          <div className="border-thick bg-surface p-4 text-center sm:min-w-40">
            <p className="font-display text-7xl font-bold leading-none text-ink md:text-8xl">
              {years}+
            </p>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-ink-soft">
              {t.operator2.years}
            </p>
            <span aria-hidden="true" className="mt-3 block h-2 w-full bg-accent" />
          </div>
          <Reveal>
            <p className="text-base leading-relaxed text-ink md:text-lg">{profile.summary[lang]}</p>
          </Reveal>
        </div>
        <dl className="m-0 grid gap-4 p-5 pt-0 sm:grid-cols-2 sm:p-6 sm:pt-0">
          <Field label={t.operator2.role}>
            <span className="font-bold">{current.role}</span>
            <span className="block font-mono text-sm text-ink-soft">{current.company}</span>
          </Field>
          <Field label={t.operator2.location}>
            <span className="inline-flex items-center gap-2">
              <MapPin size={16} aria-hidden="true" />
              {profile.location}
            </span>
          </Field>
          <Field label={t.operator2.specialization}>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {t.operator2.specializationTags.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>
          </Field>
          <Field label={t.operator2.education}>
            <span className="inline-flex items-start gap-2">
              <GraduationCap size={16} className="mt-1 shrink-0" aria-hidden="true" />
              <span>
                <span className="block font-bold">{education.school}</span>
                <span className="block text-sm">{education.degree[lang]}</span>
                <span className="block font-mono text-xs text-ink-soft">
                  {`${education.location} / ${formatRange(education.start, education.end, lang)} / ${t.operator2.gpaLabel} ${education.gpa.toFixed(2)} / ${education.gpaScale.toFixed(2)}`}
                </span>
              </span>
            </span>
          </Field>
        </dl>
      </article>
    </TiltCard>
  );
}
