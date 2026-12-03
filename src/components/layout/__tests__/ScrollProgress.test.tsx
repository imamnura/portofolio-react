import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrollProgress } from "../ScrollProgress";

afterEach(() => {
  vi.restoreAllMocks();
  window.scrollY = 0;
});

describe("ScrollProgress", () => {
  it("is a decorative bar scaled to the page scroll progress", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 5000,
    });
    window.innerHeight = 1000;
    window.scrollY = 1000;
    const { container } = render(<ScrollProgress />);
    const root = container.querySelector("[data-scroll-progress]") as HTMLElement;
    expect(root).toHaveAttribute("aria-hidden", "true");
    const bar = root.firstElementChild as HTMLElement;
    expect(bar.style.transform).toBe("scaleX(0.25)");

    window.scrollY = 4000;
    window.dispatchEvent(new Event("scroll"));
    expect(bar.style.transform).toBe("scaleX(1)");
  });
});
