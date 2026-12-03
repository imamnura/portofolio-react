import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { ArsenalSection } from "../ArsenalSection";

function wrap(lang: "en" | "id" = "en") {
  return render(
    <LangProvider initial={lang}>
      <ArsenalSection />
    </LangProvider>,
  );
}

describe("ArsenalSection", () => {
  it("renders one h3 per category with localized names", () => {
    wrap();
    const names = Object.values(DICT.en.arsenal2.categories);
    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual(names);
  });

  it("localizes category headings in ID", () => {
    wrap("id");
    expect(
      screen.getByRole("heading", { level: 3, name: DICT.id.arsenal2.categories.infra }),
    ).toBeInTheDocument();
  });

  it("lists tools in labelled groups and has no progress bars", () => {
    wrap();
    const group = screen.getByRole("region", { name: DICT.en.arsenal2.categories.frontend });
    expect(within(group).getAllByRole("listitem").length).toBeGreaterThan(0);
    expect(within(group).getByText(DATA.skills.Frontend[0])).toBeInTheDocument();
    expect(screen.queryAllByRole("progressbar")).toHaveLength(0);
  });

  it("uses decorative icons and falls back to an initial on image error", () => {
    const { container } = wrap();
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("loading", "lazy");
    fireEvent.error(img);
    expect(img.isConnected).toBe(false);
  });

  it("pops the tool cards in with a stagger when motion is on", () => {
    const { container } = wrap();
    const cards = container.querySelectorAll("li[data-pop]");
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBe(screen.getAllByRole("listitem").length);
    // Held at the hidden pose until the group scrolls into view.
    expect((cards[0] as HTMLElement).style.opacity).toBe("0");
  });

  it("renders static cards under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { container } = wrap();
      expect(container.querySelectorAll("li[data-pop]")).toHaveLength(0);
      expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
    } finally {
      restore();
    }
  });
});
