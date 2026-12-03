import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SplitText } from "../SplitText";

describe("SplitText", () => {
  it("exposes the full text once as a heading name", () => {
    render(<SplitText text="I ORCHESTRATE" as="h1" />);
    expect(screen.getByRole("heading", { level: 1, name: "I ORCHESTRATE" })).toBeInTheDocument();
  });

  it("exposes accessible text exactly once for as=p", () => {
    const { container } = render(<SplitText text="I ORCHESTRATE" as="p" />);
    expect(screen.getAllByText("I ORCHESTRATE")).toHaveLength(1);
    expect(container.querySelector("p")).toContainElement(screen.getByText("I ORCHESTRATE"));
  });

  it("exposes accessible text exactly once for as=span", () => {
    render(<SplitText text="I ORCHESTRATE" as="span" />);
    expect(screen.getAllByText("I ORCHESTRATE")).toHaveLength(1);
  });

  it("applies lang to the wrapper element when given (WCAG 3.1.2)", () => {
    render(<SplitText text="I ORCHESTRATE" as="h1" lang="en" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
  });

  it("omits the lang attribute by default", () => {
    render(<SplitText text="I ORCHESTRATE" as="h1" />);
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveAttribute("lang");
  });

  it("hides the visual token layer from assistive tech", () => {
    const { container } = render(<SplitText text="I ORCHESTRATE" />);
    const hidden = container.querySelector("[aria-hidden='true']");
    expect(hidden).not.toBeNull();
    expect(hidden?.textContent).toBe("I ORCHESTRATE");
  });

  it("separates words with a real space and skips empty tokens", () => {
    const { container } = render(<SplitText text="I  ORCHESTRATE  NOW" />);
    const hidden = container.querySelector("[aria-hidden='true']") as HTMLElement;
    expect(hidden.textContent).toBe("I ORCHESTRATE NOW");
    expect(hidden.querySelectorAll(":scope > span")).toHaveLength(3);
  });

  it("keeps spaces as non-collapsing characters when splitting by char", () => {
    const { container } = render(<SplitText text="A B" by="char" />);
    const hidden = container.querySelector("[aria-hidden='true']") as HTMLElement;
    const tokens = Array.from(hidden.querySelectorAll(":scope > span"), (el) => el.textContent);
    // A plain space would collapse to zero width inside its inline-block token: it must be a
    // no-break space (written as an escape so it cannot be confused with U+0020).
    expect(tokens).toEqual(["A", "\u00a0", "B"]);
    expect(hidden.textContent).toBe("A\u00a0B");
    expect(hidden.textContent).not.toContain(" ");
  });

  it("with trigger=view keeps the tokens masked until the text scrolls into view", () => {
    const { container } = render(<SplitText text="ENGINEERING ARSENAL" as="h2" trigger="view" />);
    const tokens = container.querySelectorAll("[aria-hidden='true'] span.inline-block > span");
    expect(tokens).toHaveLength(2);
    for (const token of tokens) expect((token as HTMLElement).style.opacity).toBe("0");
    expect(
      screen.getByRole("heading", { level: 2, name: "ENGINEERING ARSENAL" }),
    ).toBeInTheDocument();
  });

  it("forwards an id to the wrapper (for aria-labelledby)", () => {
    render(<SplitText text="Records" as="h2" id="records-title" />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "records-title");
  });

  // Regression: the per-token delay must live in the variant. Passed as a `transition` prop it
  // was overridden by the variant's own transition and every token moved in lockstep.
  it("staggers the tokens: the last word is still hidden when the first starts moving", async () => {
    const words = "ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN";
    const { container } = render(<SplitText text={words} />);
    const tokens = Array.from(
      container.querySelectorAll<HTMLElement>("[aria-hidden='true'] span.overflow-hidden > span"),
    );
    expect(tokens).toHaveLength(10);
    const first = tokens[0];
    const last = tokens[tokens.length - 1];
    await waitFor(() => expect(Number(first.style.opacity)).toBeGreaterThan(0), {
      interval: 5,
    });
    expect(Number(last.style.opacity || 0)).toBe(0);
    expect(last.style.transform).toContain("110%");
  });

  it("replays the reveal for new words when the text changes (language switch)", () => {
    const { container, rerender } = render(<SplitText text="Tentang Saya" as="h2" />);
    const layer = container.querySelector("h2 > span[aria-hidden='true']");
    rerender(<SplitText text="About Me" as="h2" />);
    const next = container.querySelector("h2 > span[aria-hidden='true']");
    expect(next).not.toBe(layer);
    expect(next).toHaveTextContent("About Me");
    expect(screen.getAllByText("About Me")).toHaveLength(1);
  });
});
