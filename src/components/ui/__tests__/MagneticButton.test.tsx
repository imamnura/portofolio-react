import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../test/mockMedia";
import { MagneticButton } from "../MagneticButton";

describe("MagneticButton", () => {
  let restore: () => void;
  afterEach(() => restore?.());

  it("renders an anchor with href when as=a and is focusable", () => {
    restore = mockMatchMedia([]);
    render(
      <MagneticButton as="a" href="#connect">
        Go
      </MagneticButton>,
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link).toHaveAttribute("href", "#connect");
    link.focus();
    expect(link).toHaveFocus();
  });

  it("renders a button by default", () => {
    restore = mockMatchMedia([]);
    render(<MagneticButton>Click</MagneticButton>);
    expect(screen.getByRole("button", { name: "Click" })).toBeInTheDocument();
  });

  it("sets no transform under reduced motion", () => {
    restore = mockMatchMedia(["prefers-reduced-motion"]);
    render(<MagneticButton>Still</MagneticButton>);
    const btn = screen.getByRole("button", { name: "Still" });
    expect(btn.style.transform).toBe("");
  });

  it("sets no transform for coarse pointers", () => {
    restore = mockMatchMedia(["pointer: coarse"]);
    render(<MagneticButton>Touch</MagneticButton>);
    expect(screen.getByRole("button", { name: "Touch" }).style.transform).toBe("");
  });
});
