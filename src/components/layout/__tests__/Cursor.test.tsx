import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LangProvider } from "../../../hooks/useLang";
import { mockMatchMedia } from "../../../test/mockMedia";
import { Cursor } from "../Cursor";
import { SkipLink } from "../SkipLink";

describe("Cursor", () => {
  it("renders nothing on coarse pointer", () => {
    const restore = mockMatchMedia(["pointer: coarse"]);
    const { container } = render(<Cursor />);
    expect(container).toBeEmptyDOMElement();
    restore();
  });
  it("renders nothing with reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    const { container } = render(<Cursor />);
    expect(container).toBeEmptyDOMElement();
    restore();
  });
  it("renders an aria-hidden, pointer-events-none overlay otherwise", () => {
    const { container } = render(<Cursor />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root.className).toContain("pointer-events-none");
  });
});

describe("SkipLink", () => {
  it("links to #main", () => {
    const { getByRole } = render(
      <LangProvider initial="en">
        <SkipLink />
      </LangProvider>,
    );
    expect(getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", "#main");
  });
});
