import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { METRICS } from "../../../../constants/stats";
import { LangProvider } from "../../../../hooks/useLang";
import { ThemeProvider } from "../../../../hooks/useTheme";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { RecordsSection } from "../RecordsSection";

let restore: () => void;

function wrap(lang: "en" | "id" = "en") {
  return render(
    <LangProvider initial={lang}>
      <ThemeProvider>
        <RecordsSection />
      </ThemeProvider>
    </LangProvider>,
  );
}

describe("RecordsSection (reduced motion)", () => {
  beforeEach(() => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
  });
  afterEach(() => restore());

  it("renders every metric label and context in EN and ID", () => {
    const { unmount } = wrap("en");
    for (const m of METRICS) {
      expect(screen.getByText(m.label.en)).toBeInTheDocument();
      if (m.context) expect(screen.getByText(m.context.en)).toBeInTheDocument();
    }
    expect(screen.queryByText(METRICS[0].label.id)).not.toBeInTheDocument();
    unmount();
    wrap("id");
    for (const m of METRICS) {
      expect(screen.getByText(m.label.id)).toBeInTheDocument();
      if (m.context) expect(screen.getByText(m.context.id)).toBeInTheDocument();
    }
    expect(screen.queryByText(METRICS[0].label.en)).not.toBeInTheDocument();
  });

  it("shows counter final values and exact text values", () => {
    wrap();
    expect(screen.getByText("~1,400")).toBeInTheDocument();
    expect(screen.getByText("4,458")).toBeInTheDocument();
    expect(screen.getByText("601")).toBeInTheDocument();
    for (const m of METRICS) {
      if (m.kind === "text") expect(screen.getByText(m.text.en)).toBeInTheDocument();
    }
  });

  it("localizes text metric values in Indonesian", () => {
    wrap("id");
    expect(screen.getByText("15–25 poin")).toBeInTheDocument();
    expect(screen.queryByText("15–25 pts")).not.toBeInTheDocument();
  });

  it("reads label, value, context in order for each tile without progress bars", () => {
    wrap();
    const item = screen.getByText("Passing tests").closest("li") as HTMLElement;
    const text = item.textContent ?? "";
    expect(text.indexOf("Passing tests")).toBeLessThan(text.indexOf("4,458"));
    expect(text.indexOf("4,458")).toBeLessThan(text.indexOf("Bluebird Reservation Web"));
    expect(within(item).queryByRole("progressbar")).toBeNull();
  });

  it("renders the GitHub chart with a11y attributes and a focusable scroll region", () => {
    wrap();
    const img = screen.getByRole("img", {
      name: `${DATA.profile.githubUsername} — ${DICT.en.a11y.githubContributionChart}`,
    });
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
    expect(img.getAttribute("src")).toContain(DATA.profile.githubUsername);
    const region = screen.getByRole("region", { name: DICT.en.records2.githubTitle });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).not.toHaveClass("invert");
    const link = screen.getByRole("link", { name: `@${DATA.profile.githubUsername}` });
    expect(link).toHaveAttribute("href", DATA.profile.github);
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("applies the invert filter to the chart in dark theme", () => {
    restore();
    restore = mockMatchMedia(["prefers-reduced-motion", "prefers-color-scheme: dark"]);
    wrap();
    expect(screen.getByRole("region", { name: DICT.en.records2.githubTitle })).toHaveClass(
      "invert",
    );
  });
});

describe("RecordsSection (motion allowed)", () => {
  beforeEach(() => {
    restore = mockMatchMedia([]);
  });
  afterEach(() => restore());

  it("mounts counters only for counter metrics and keeps text metrics static", () => {
    const { container } = wrap();
    const counters = container.querySelectorAll("[data-metric-kind='counter']");
    const texts = container.querySelectorAll("[data-metric-kind='text']");
    expect(counters).toHaveLength(METRICS.filter((m) => m.kind === "counter").length);
    expect(texts).toHaveLength(METRICS.filter((m) => m.kind === "text").length);
    for (const el of texts) expect(el.querySelector(".tabular-nums")).toBeNull();
    for (const el of counters) expect(el.querySelector(".tabular-nums")).not.toBeNull();
    // counters start at zero before animating; text values are final immediately
    expect(screen.getByText("~0")).toBeInTheDocument();
    expect(screen.getByText("30–40%")).toBeInTheDocument();
  });
});
