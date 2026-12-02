type StatusDotProps = { status: "online" | "idle"; label: string };

export function StatusDot({ status, label }: StatusDotProps) {
  const fill = status === "online" ? "bg-signal" : "bg-muted";
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink">
      <span aria-hidden="true" className={`h-2.5 w-2.5 border border-ink ${fill}`} />
      <span>{label}</span>
      <span className="sr-only">{status}</span>
    </span>
  );
}
