import { DATA } from "../../../constants";
import { GITHUB_CHART_COLOR } from "../../../constants/github";
import { useLang } from "../../../hooks/useLang";
import { useTheme } from "../../../hooks/useTheme";
import { GithubIcon } from "../../icons/GithubIcon";

const TITLE_ID = "records-github-title";

export function GithubChart() {
  const { t } = useLang();
  const { isDark } = useTheme();
  const { githubUsername: username, github } = DATA.profile;
  return (
    <div className="mt-12 border-thick bg-surface-2 p-5 sm:p-8">
      <h3
        id={TITLE_ID}
        className="mb-2 flex items-center gap-2 font-display text-lg font-bold uppercase tracking-wide text-ink"
      >
        <GithubIcon size={20} aria-hidden="true" />
        {t.records2.githubTitle}
      </h3>
      <p className="mb-6 text-ink-soft">
        {t.records2.githubDesc}{" "}
        <a
          href={github}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring bg-ink px-1.5 py-0.5 font-mono font-bold text-surface"
        >
          @{username}
        </a>
      </p>
      <section
        aria-labelledby={TITLE_ID}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard reachable
        tabIndex={0}
        className={`focus-ring custom-scrollbar flex w-full max-w-full touch-pan-x justify-start overflow-x-auto overflow-y-hidden border-thick bg-white p-3 pb-4 sm:justify-center ${isDark ? "invert hue-rotate-180" : ""}`}
      >
        <img
          src={`https://ghchart.rshah.org/${GITHUB_CHART_COLOR}/${username}`}
          alt={`${username} — ${t.a11y.githubContributionChart}`}
          width={700}
          height={100}
          className="mx-auto h-auto min-w-175 shrink-0 object-contain"
          loading="lazy"
          decoding="async"
        />
      </section>
    </div>
  );
}
