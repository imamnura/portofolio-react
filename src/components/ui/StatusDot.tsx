type StatusDotProps = { status: "online" | "idle"; label: string };

/** The visible label states the state; the dot is decorative and only picks the fill. */
export function StatusDot({ status, label }: StatusDotProps) {
  const fill = status === "online" ? "bg-signal" : "bg-muted";
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink">
      <span aria-hidden="true" className={`h-2.5 w-2.5 border border-ink ${fill}`} />
      <span>{label}</span>
    </span>
  );
}
