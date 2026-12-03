import { render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { LangProvider } from "../../../../hooks/useLang";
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
    expect(lines[0]).not.toHaveClass("bg-accent");
    expect(lines[1]).toHaveTextContent("Arifin");
    expect(lines[1]).toHaveClass("bg-accent");
  });

  it("renders a one-word name on a single line", () => {
    const { container } = render(<HeroName name="Imam" />);
    const lines = container.querySelectorAll("[data-name-line]");
    expect(lines).toHaveLength(1);
    expect(lines[0]).not.toHaveClass("bg-accent");
  });

  it("splits the visual copy into animated characters when motion is allowed", () => {
    const { container } = render(<HeroName name="Imam Nur" />);
    expect(container.querySelectorAll("[data-name-char]")).toHaveLength("ImamNur".length);
  });

  // Regression: per-character delays inside the variant (see SplitText's stagger test).
  it("staggers the characters: the last is still hidden when the first starts moving", async () => {
    const { container } = render(<HeroName name="Imam Nur Arifin" />);
    const chars = Array.from(container.querySelectorAll<HTMLElement>("[data-name-char]"));
    const first = chars[0];
    const last = chars[chars.length - 1];
    await waitFor(() => expect(Number(first.style.opacity)).toBeGreaterThan(0), {
      interval: 5,
    });
    expect(Number(last.style.opacity || 0)).toBe(0);
    expect(last.style.transform).toContain("110%");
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
  const renderTag = (ui: ReactElement) => render(<LangProvider initial="en">{ui}</LangProvider>);
  const TAGLINE = "I BUILD FAST. I SHIP OFTEN.";

  it("puts each sentence on its own line and keeps a one-letter first word with the next", () => {
    const { container } = renderTag(<HeroTagline text={TAGLINE} />);
    const lines = container.querySelectorAll("[data-tagline-line]");
    expect(lines).toHaveLength(2);
    for (const line of lines) expect(line).toHaveClass("block");
    // No orphan "I" at the end of a line: "I" + no-break space + next word.
    expect(lines[1].textContent?.trim().startsWith("I\u00a0SHIP")).toBe(true);
    // The accessible copy stays exact and is read once.
    expect(screen.getAllByText(TAGLINE)).toHaveLength(1);
  });

  it("splits the line after each full stop", () => {
    expect(splitSentences(TAGLINE)).toEqual(["I BUILD FAST.", "I SHIP OFTEN."]);
    expect(splitSentences("One line")).toEqual(["One line"]);
  });

  it("is an English paragraph whose text is read once", () => {
    const { container } = renderTag(<HeroTagline text={TAGLINE} />);
    const p = container.querySelector("p[data-hero-tagline]");
    expect(p).toHaveAttribute("lang", "en");
    expect(screen.getAllByText(TAGLINE)).toHaveLength(1);
    // Visual copy: same text, with a no-break space binding "I" to the next word.
    expect(p?.querySelector("[aria-hidden='true']")?.textContent?.replace(/\u00a0/g, " ")).toBe(
      TAGLINE,
    );
  });

  it("types itself out character by character behind an aria-hidden caret", () => {
    const { container } = renderTag(<HeroTagline text={TAGLINE} delay={0.5} />);
    const chars = container.querySelectorAll("[data-type-char]");
    // Every character except the space between the two sentences (rendered between spans).
    expect(chars).toHaveLength(TAGLINE.length - 1);
    expect((chars[0] as HTMLElement).style.opacity).toBe("0");
    const caret = container.querySelector("[data-caret]") as HTMLElement;
    expect(caret.closest("[aria-hidden='true']")).not.toBeNull();
    // On the closing sentence line (a block from sm), not on a line of its own.
    expect(caret.parentElement?.textContent).toContain("OFTEN.");
    // Out of the flow: it can never wrap onto a line of its own (it did at 390 px).
    expect(caret).toHaveClass("absolute");
    expect(caret.className).toContain("motion-on:animate-[caret");
    expect(caret.style.animationDelay).toBe(`${(0.5 + TAGLINE.length * 0.022).toFixed(2)}s`);
  });

  it("starts the caret blink only once the tagline plays", () => {
    const { container, rerender } = renderTag(<HeroTagline text={TAGLINE} play={false} />);
    const caret = () => container.querySelector("[data-caret]") as HTMLElement;
    expect(caret().className).not.toContain("animate-[caret");
    rerender(
      <LangProvider initial="en">
        <HeroTagline text={TAGLINE} play />
      </LangProvider>,
    );
    expect(caret().className).toContain("motion-on:animate-[caret");
  });

  it("renders the sentences statically under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { container } = renderTag(<HeroTagline text={TAGLINE} />);
    expect(container.querySelectorAll("[data-type-char]")).toHaveLength(0);
    expect(container.querySelector("[data-caret]")).toBeNull();
    expect(
      container.querySelector("[aria-hidden='true']")?.textContent?.replace(/\u00a0/g, " "),
    ).toBe(TAGLINE);
  });
});
