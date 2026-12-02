import { useLang } from "../../hooks/useLang";

export function SkipLink() {
  const { t } = useLang();
  return (
    <a
      href="#main"
      className="focus-ring fixed left-4 top-4 z-[100] -translate-y-24 border-thick bg-surface px-4 py-2 font-mono text-sm font-bold uppercase text-ink focus:translate-y-0"
    >
      {t.a11y.skipToContent}
    </a>
  );
}
