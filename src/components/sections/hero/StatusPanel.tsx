import { useId } from "react";
import { StatusDot } from "../../ui/StatusDot";

type StatusPanelProps = {
  items: readonly string[];
  className?: string;
};

/** Mission-control readout: one StatusDot per status string, framed as a brutalist card. */
export function StatusPanel({ items, className = "" }: StatusPanelProps) {
  const headingId = useId();
  return (
    <div className={`border-thick bg-surface text-ink shadow-hard ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-surface-2 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">
        <p id={headingId} className="m-0">
          SYS/STATUS
        </p>
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 bg-accent motion-safe:animate-pulse" />
          RX
        </span>
      </div>
      <ul aria-labelledby={headingId} className="m-0 list-none space-y-3 px-4 py-4">
        {items.map((item) => (
          <li key={item}>
            <StatusDot status="online" label={item} />
          </li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft"
      >
        <span>NODE AF-01</span>
        <span className="flex gap-0.5">
          <span className="h-2.5 w-1.5 bg-ink" />
          <span className="h-2.5 w-1.5 bg-ink" />
          <span className="h-2.5 w-1.5 bg-ink" />
          <span className="h-2.5 w-1.5 bg-line" />
        </span>
      </div>
    </div>
  );
}
