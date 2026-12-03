import { RotateCw } from "lucide-react";
import { Component, type ReactNode } from "react";
import { useLang } from "../../hooks/useLang";

function SectionsFailed() {
  const { t } = useLang();
  return (
    <div
      role="alert"
      data-sections-failed
      className="border-t-2 border-ink bg-surface-2 px-6 py-16 text-ink md:px-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-5">
        <p className="max-w-2xl text-lg">{t.errors.sectionsFailed}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="focus-ring inline-flex min-h-11 items-center gap-2 border-thick bg-ink px-5 py-2.5 font-mono text-sm font-bold uppercase tracking-wider text-surface"
        >
          <RotateCw size={16} aria-hidden="true" />
          {t.errors.reload}
        </button>
      </div>
    </div>
  );
}

type State = { failed: boolean };

/**
 * Error boundary around the lazy sections. A chunk that still fails after `retryImport` gave up
 * used to unmount the whole React tree (blank page); now the hero, navbar and footer stay and
 * the reader gets a short, bilingual explanation with a reload button.
 */
export class SectionsBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <SectionsFailed /> : this.props.children;
  }
}
