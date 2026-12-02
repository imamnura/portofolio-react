import { METRICS } from "../../../constants/stats";
import { useLang } from "../../../hooks/useLang";
import { SectionShell } from "../../ui/SectionShell";
import { GithubChart } from "./GithubChart";
import { MetricTile } from "./MetricTile";

const COUNTERS = METRICS.filter((m) => m.kind === "counter");
const TEXTS = METRICS.filter((m) => m.kind === "text");

export function RecordsSection() {
  const { t } = useLang();
  const s = t.sections.records;
  return (
    <SectionShell id="records" code={s.code} title={s.title} subtitle={s.subtitle}>
      <p className="mb-8 max-w-prose text-ink-soft">{t.records2.hint}</p>
      <h3 className="mb-4 font-display text-lg font-bold uppercase tracking-wide text-ink">
        {t.records2.countersTitle}
      </h3>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {COUNTERS.map((m, i) => (
          <MetricTile key={m.id} metric={m} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"} />
        ))}
      </ul>
      <h3 className="mb-4 mt-12 font-display text-lg font-bold uppercase tracking-wide text-ink">
        {t.records2.textTitle}
      </h3>
      <ul className="grid gap-4 md:grid-cols-3">
        {TEXTS.map((m) => (
          <MetricTile key={m.id} metric={m} />
        ))}
      </ul>
      <GithubChart />
    </SectionShell>
  );
}
