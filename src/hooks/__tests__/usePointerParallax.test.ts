import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { usePointerParallax } from "../usePointerParallax";

function move(clientX: number, clientY: number, pointerType = "mouse") {
  const e = new MouseEvent("pointermove", { clientX, clientY }) as MouseEvent & {
    pointerType: string;
  };
  Object.defineProperty(e, "pointerType", { value: pointerType });
  window.dispatchEvent(e);
}

describe("usePointerParallax", () => {
  it("maps the pointer to -1..1 around the viewport centre while enabled", () => {
    window.innerWidth = 1000;
    window.innerHeight = 800;
    const { result } = renderHook(() => usePointerParallax(true));
    move(1000, 0);
    expect(result.current.nx.get()).toBe(1);
    expect(result.current.ny.get()).toBe(-1);
    move(500, 400);
    expect(result.current.nx.get()).toBe(0);
    expect(result.current.ny.get()).toBe(0);
  });

  it("ignores touch pointers", () => {
    window.innerWidth = 1000;
    const { result } = renderHook(() => usePointerParallax(true));
    move(0, 0, "touch");
    expect(result.current.nx.get()).toBe(0);
  });

  it("does not listen while disabled and recentres when switched off", () => {
    const add = vi.spyOn(window, "addEventListener");
    const { result, rerender } = renderHook(({ on }) => usePointerParallax(on), {
      initialProps: { on: false },
    });
    expect(add.mock.calls.some(([type]) => type === "pointermove")).toBe(false);
    rerender({ on: true });
    move(0, 0);
    expect(result.current.nx.get()).toBe(-1);
    rerender({ on: false });
    expect(result.current.nx.get()).toBe(0);
    move(1000, 0);
    expect(result.current.nx.get()).toBe(0);
    add.mockRestore();
  });
});
