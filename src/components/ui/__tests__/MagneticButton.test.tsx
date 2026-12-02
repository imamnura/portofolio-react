import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

  it("translates toward the pointer when enabled (positive control)", async () => {
    restore = mockMatchMedia([]);
    render(<MagneticButton>Pull</MagneticButton>);
    const btn = screen.getByRole("button", { name: "Pull" });
    btn.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }) as DOMRect;
    fireEvent.pointerMove(btn, { clientX: 100, clientY: 40 });
    await waitFor(() => expect(btn.style.transform).toMatch(/translate/));
    expect(btn.style.transform).not.toMatch(/translateX\(0px\)/);
  });
});
