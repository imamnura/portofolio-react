import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { HeroName } from "../HeroName";
import { HeroTagline, splitSentences } from "../HeroTagline";

describe("HeroName", () => {
  let restore: (() => void) | undefined;
  afterEach(() => {
    restore?.();
    restore = undefined;
  });

  it("is an h1 named by the plain name, with the visual copy hidden from assistive tech", () => {
    const { container } = render(<HeroName name="Imam Nur Arifin" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Imam Nur Arifin");
    const visual = container.querySelector("h1 > [aria-hidden='true']");
    expect(visual).not.toBeNull();
    expect(visual?.textContent?.replace(/\s+/g, " ")).toBe("Imam Nur Arifin");
  });

  it("keeps the given names on line one and puts the family name, in accent, on line two", () => {
    const { container } = render(<HeroName name="Imam Nur Arifin" />);
    const lines = container.querySelectorAll("[data-name-line]");
    expect(lines).toHaveLength(2);
    expect(lines[0].textContent?.replace(/\s+/g, " ")).toBe("Imam Nur");
    expect(lines[0]).not.toHaveClass("text-accent");
    expect(lines[1]).toHaveTextContent("Arifin");
    expect(lines[1]).toHaveClass("text-accent");
  });

  it("renders a one-word name on a single line", () => {
    const { container } = render(<HeroName name="Imam" />);
    const lines = container.querySelectorAll("[data-name-line]");
    expect(lines).toHaveLength(1);
    expect(lines[0]).not.toHaveClass("text-accent");
  });

  it("splits the visual copy into animated characters when motion is allowed", () => {
    const { container } = render(<HeroName name="Imam Nur" />);
    expect(container.querySelectorAll("[data-name-char]")).toHaveLength("ImamNur".length);
  });

  it("renders static characters under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { container } = render(<HeroName name="Imam Nur" />);
    expect(container.querySelectorAll("[data-name-char]")).toHaveLength(0);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Imam Nur");
  });
});

describe("HeroTagline", () => {
  let restore: (() => void) | undefined;
  afterEach(() => {
    restore?.();
    restore = undefined;
  });
  const TAGLINE = "I DON'T JUST WRITE CODE. I ORCHESTRATE INTELLIGENCE.";

  it("splits the line after each full stop", () => {
    expect(splitSentences(TAGLINE)).toEqual([
      "I DON'T JUST WRITE CODE.",
      "I ORCHESTRATE INTELLIGENCE.",
    ]);
    expect(splitSentences("One line")).toEqual(["One line"]);
  });

  it("is an English paragraph whose text is read once", () => {
    const { container } = render(<HeroTagline text={TAGLINE} />);
    const p = container.querySelector("p[data-hero-tagline]");
    expect(p).toHaveAttribute("lang", "en");
    expect(screen.getAllByText(TAGLINE)).toHaveLength(1);
    expect(p?.querySelector("[aria-hidden='true']")?.textContent).toBe(TAGLINE);
  });

  it("types itself out character by character behind an aria-hidden caret", () => {
    const { container } = render(<HeroTagline text={TAGLINE} delay={0.5} />);
    const chars = container.querySelectorAll("[data-type-char]");
    // Every character except the space between the two sentences (rendered between spans).
    expect(chars).toHaveLength(TAGLINE.length - 1);
    expect((chars[0] as HTMLElement).style.opacity).toBe("0");
    const caret = container.querySelector("[data-caret]") as HTMLElement;
    expect(caret.closest("[aria-hidden='true']")).not.toBeNull();
    // On the closing sentence line (a block from sm), not on a line of its own.
    expect(caret.parentElement?.textContent).toContain("INTELLIGENCE.");
    expect(caret.className).toContain("motion-on:animate-[caret");
    expect(caret.style.animationDelay).toBe(`${(0.5 + TAGLINE.length * 0.022).toFixed(2)}s`);
  });

  it("renders the sentences statically under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { container } = render(<HeroTagline text={TAGLINE} />);
    expect(container.querySelectorAll("[data-type-char]")).toHaveLength(0);
    expect(container.querySelector("[data-caret]")).toBeNull();
    expect(container.querySelector("[aria-hidden='true']")?.textContent).toBe(TAGLINE);
  });
});
