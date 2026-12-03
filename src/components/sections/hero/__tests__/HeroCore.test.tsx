import { act, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import { IntelligenceCore } from "../../../three/IntelligenceCore";
import { HeroSection } from "../HeroSection";

type StubProps = { onFail: () => void; onReady?: () => void };

// The real CoreScene pulls in three + @react-three/fiber, which must never load in jsdom.
// `sceneModule` records whether the lazy chunk was requested at all, `sceneRender` every render.
const spies = vi.hoisted(() => ({
  sceneModule: vi.fn(),
  sceneRender: vi.fn(),
  throwOnRender: false,
  last: null as StubProps | null,
}));

vi.mock("../../../three/CoreScene", () => {
  spies.sceneModule();
  return {
    default: (props: StubProps) => {
      spies.sceneRender(props);
      spies.last = props;
      if (spies.throwOnRender) throw new Error("WebGL renderer could not be created");
      return <div data-testid="core-scene-stub" />;
    },
  };
});

const en = DICT.en;
// The scene mounts after two idle steps (WebGL probe, then scene) plus a lazy import.
const SCENE_WAIT = { timeout: 4000 };
const REDUCED = "(prefers-reduced-motion: reduce)";
const originalMatchMedia = window.matchMedia;

let reduced = false;
let listeners: Array<() => void> = [];

function installMatchMedia() {
  window.matchMedia = ((query: string) => ({
    get matches() {
      return query === REDUCED ? reduced : false;
    },
    media: query,
    addEventListener: (_e: string, cb: () => void) => {
      if (query === REDUCED) listeners.push(cb);
    },
    removeEventListener: (_e: string, cb: () => void) => {
      listeners = listeners.filter((l) => l !== cb);
    },
  })) as unknown as typeof window.matchMedia;
}

function installCapableDevice() {
  vi.stubGlobal("WebGLRenderingContext", class {});
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as unknown as RenderingContext,
  );
  vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(8);
}

function renderHero(): ReturnType<typeof render> {
  return render(
    <LangProvider initial="en">
      <HeroSection core={<IntelligenceCore />} />
    </LangProvider>,
  );
}

function wrapCore(ui: ReactNode) {
  return render(<LangProvider initial="en">{ui}</LangProvider>);
}

const fallbackImg = () => screen.getByRole("img", { name: en.a11y.coreImage });
const coreRoot = (container: HTMLElement) =>
  container.querySelector("[data-intelligence-core]") as HTMLElement;

beforeEach(() => {
  reduced = false;
  listeners = [];
  spies.sceneModule.mockClear();
  spies.sceneRender.mockClear();
  spies.throwOnRender = false;
  spies.last = null;
  installMatchMedia();
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Hero intelligence core: disabled", () => {
  it("shows the static fallback and never loads the 3D module under reduced motion", async () => {
    installCapableDevice();
    reduced = true;
    vi.useFakeTimers();
    renderHero();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(fallbackImg()).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.queryByTestId("core-scene-stub")).not.toBeInTheDocument();
    expect(spies.sceneModule).not.toHaveBeenCalled();
    expect(spies.sceneRender).not.toHaveBeenCalled();
  });

  it("shows the static fallback and never loads the 3D module without WebGL", async () => {
    vi.spyOn(window.navigator, "hardwareConcurrency", "get").mockReturnValue(8);
    vi.useFakeTimers();
    renderHero();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(fallbackImg()).toBeInTheDocument();
    expect(spies.sceneModule).not.toHaveBeenCalled();
    expect(spies.sceneRender).not.toHaveBeenCalled();
  });

  it("keeps the hero headline and CTAs whatever the core does", () => {
    renderHero();
    expect(screen.getByRole("heading", { level: 1, name: DATA.profile.name })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: new RegExp(en.hero2.ctaProjects) }),
    ).toBeInTheDocument();
  });
});

describe("Hero intelligence core: enabled", () => {
  beforeEach(() => {
    installCapableDevice();
  });

  it("mounts the scene only after first paint (idle), over a single fallback image", async () => {
    renderHero();
    // Not in the first commit: the scene waits for an idle callback.
    expect(screen.queryByTestId("core-scene-stub")).not.toBeInTheDocument();
    expect(fallbackImg()).toBeInTheDocument();

    expect(await screen.findByTestId("core-scene-stub", {}, SCENE_WAIT)).toBeInTheDocument();
    expect(spies.sceneModule).toHaveBeenCalledTimes(1);
    // The canvas layer is decorative; the fallback keeps the accessible description.
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByTestId("core-scene-stub").closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("uses requestIdleCallback when available and cancels it on unmount", () => {
    const ric = vi.fn(() => 7);
    const cic = vi.fn();
    vi.stubGlobal("requestIdleCallback", ric);
    vi.stubGlobal("cancelIdleCallback", cic);
    const { unmount } = renderHero();
    expect(ric).toHaveBeenCalledTimes(1);
    unmount();
    expect(cic).toHaveBeenCalledWith(7);
    expect(spies.sceneModule).not.toHaveBeenCalled();
  });

  it("hides the fallback visually once the scene reports its first frame", async () => {
    const { container } = renderHero();
    await screen.findByTestId("core-scene-stub", {}, SCENE_WAIT);
    expect(coreRoot(container)).toHaveAttribute("data-state", "loading");
    act(() => spies.last?.onReady?.());
    expect(coreRoot(container)).toHaveAttribute("data-state", "live");
    // Still exposed to assistive tech (the canvas is aria-hidden).
    expect(fallbackImg()).toBeInTheDocument();
  });

  it("swaps back to the static fallback when the scene calls onFail (context lost)", async () => {
    const { container } = renderHero();
    await screen.findByTestId("core-scene-stub", {}, SCENE_WAIT);
    act(() => spies.last?.onReady?.());
    act(() => spies.last?.onFail());
    expect(screen.queryByTestId("core-scene-stub")).not.toBeInTheDocument();
    expect(coreRoot(container)).toHaveAttribute("data-state", "fallback");
    expect(fallbackImg()).toBeInTheDocument();
    // It does not try again on its own.
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(screen.queryByTestId("core-scene-stub")).not.toBeInTheDocument();
  });

  it("falls back when the scene throws while rendering (e.g. renderer creation fails)", async () => {
    spies.throwOnRender = true;
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = renderHero();
    // Two idle steps (WebGL probe, then scene mount) before the lazy scene renders.
    await waitFor(() => expect(spies.sceneRender).toHaveBeenCalled());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(screen.queryByTestId("core-scene-stub")).not.toBeInTheDocument();
    expect(coreRoot(container)).toHaveAttribute("data-state", "fallback");
    expect(fallbackImg()).toBeInTheDocument();
    consoleError.mockRestore();
  });

  it("unmounts the scene when reduced motion is switched on", async () => {
    renderHero();
    await screen.findByTestId("core-scene-stub", {}, SCENE_WAIT);
    reduced = true;
    act(() => {
      for (const l of listeners) l();
    });
    expect(screen.queryByTestId("core-scene-stub")).not.toBeInTheDocument();
    expect(fallbackImg()).toBeInTheDocument();
  });

  it("works on its own outside the hero", async () => {
    const { container } = wrapCore(<IntelligenceCore className="h-64 w-64" />);
    expect(coreRoot(container)).toHaveClass("h-64", "w-64");
    expect(await screen.findByTestId("core-scene-stub", {}, SCENE_WAIT)).toBeInTheDocument();
    expect(fallbackImg()).toBeInTheDocument();
  });
});
