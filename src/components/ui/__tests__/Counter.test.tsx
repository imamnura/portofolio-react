import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mockMatchMedia } from "../../../test/mockMedia";
import { Counter } from "../Counter";

describe("Counter", () => {
  let restore: () => void;
  afterEach(() => restore?.());

  describe("reduced motion", () => {
    beforeEach(() => {
      restore = mockMatchMedia(["prefers-reduced-motion"]);
    });

    it("renders the final formatted value immediately", () => {
      render(<Counter value={1400} prefix="~" />);
      expect(screen.getByText("~1,400")).toBeInTheDocument();
    });

    it("applies suffix", () => {
      render(<Counter value={7} suffix="+" />);
      expect(screen.getByText("7+")).toBeInTheDocument();
    });
  });

  describe("motion allowed", () => {
    beforeEach(() => {
      restore = mockMatchMedia([]);
    });

    it("starts from zero before it enters the viewport", () => {
      render(<Counter value={1400} prefix="~" />);
      expect(screen.getByText("~0")).toBeInTheDocument();
    });

    it("counts up to the final formatted value once in view", async () => {
      const original = window.IntersectionObserver;
      class InViewObserver {
        cb: IntersectionObserverCallback;
        constructor(cb: IntersectionObserverCallback) {
          this.cb = cb;
        }
        observe(target: Element) {
          this.cb(
            [{ isIntersecting: true, target } as IntersectionObserverEntry],
            this as unknown as IntersectionObserver,
          );
        }
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      }
      window.IntersectionObserver = InViewObserver as unknown as typeof IntersectionObserver;
      try {
        render(<Counter value={1400} prefix="~" duration={0.05} />);
        await waitFor(() => expect(screen.getByText("~1,400")).toBeInTheDocument());
      } finally {
        window.IntersectionObserver = original;
      }
    });
  });
});
