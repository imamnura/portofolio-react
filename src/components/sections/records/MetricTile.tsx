import { useLang } from "../../../hooks/useLang";
import type { Metric } from "../../../types/portfolio";
import { Counter } from "../../ui/Counter";
import { Reveal } from "../../ui/Reveal";

type MetricTileProps = { metric: Metric; className?: string };

export function MetricTile({ metric, className = "" }: MetricTileProps) {
  const { lang } = useLang();
  return (
    <li className={`list-none ${className}`}>
      <Reveal className="h-full">
        <div
          data-metric-kind={metric.kind}
          className="flex h-full flex-col justify-between border-thick bg-surface-2 p-5"
        >
          <span className="font-mono text-xs uppercase tracking-widest text-ink-soft">
            {metric.label[lang]}
          </span>
          <span
            className={`my-4 block font-display font-bold leading-none text-ink ${metric.kind === "counter" ? "text-5xl md:text-6xl" : "text-4xl md:text-5xl"}`}
          >
            {metric.kind === "counter" ? (
              <Counter value={metric.value} prefix={metric.prefix} suffix={metric.suffix} />
            ) : (
              metric.text[lang]
            )}
          </span>
          <span aria-hidden="true" className="mb-3 block h-1 w-12 bg-accent" />
          {metric.context ? (
            <span className="font-mono text-sm text-ink-soft">{metric.context[lang]}</span>
          ) : null}
        </div>
      </Reveal>
    </li>
  );
}
