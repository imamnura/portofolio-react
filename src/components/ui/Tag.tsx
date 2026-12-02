import type { ReactNode } from "react";

export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block border-thick bg-surface-2 px-2 py-0.5 font-mono text-xs uppercase tracking-wider text-ink ${className}`}
    >
      {children}
    </span>
  );
}
