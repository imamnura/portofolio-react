import { act, render, screen, waitFor, within } from "@testing-library/react";
import { MotionGlobalConfig } from "framer-motion";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider } from "../../../../hooks/useLang";
import {
  MOTION_STORAGE_KEY,
  MotionProvider,
  useMotionPreference,
} from "../../../../hooks/useMotionPreference";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { BootSequence } from "../BootSequence";
import { HeroSection } from "../HeroSection";

const en = DICT.en;

const grabbed: { api: ReturnType<typeof useMotionPreference> | null } = { api: null };
function GrabMotion() {
  grabbed.api = useMotionPreference();
  return null;
}

function wrap(ui: ReactNode) {
  return render(<LangProvider initial="en">{ui}</LangProvider>);
}

describe("HeroSection", () => {
  afterEach(() => {
    window.sessionStorage.clear();
  });

  it("is a labelled #hero region", () => {
    const { container } = wrap(<HeroSection />);
    const region = screen.getByRole("region", { name: en.sections.hero.title });
    expect(region).toHaveAttribute("id", "hero");
    expect(container.querySelectorAll("section#hero")).toHaveLength(1);
  });

  it("makes the owner's name the single h1", () => {
    wrap(<HeroSection />);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveAccessibleName(DATA.profile.name);
    expect(DATA.profile.name).toBe("Imam Nur Arifin");
  });

  it("renders the role as a label next to the name, not as a heading", () => {
    const { container } = wrap(<HeroSection />);
    const role = container.querySelector("[data-hero-role]");
    expect(role).toHaveTextContent(en.hero2.title);
    expect(role?.closest("h1, h2, h3")).toBeNull();
  });

  it("renders the exact tagline once, as a secondary paragraph rather than a heading", () => {
    const { container } = wrap(<HeroSection />);
    expect(en.hero2.tagline).toBe("I DON'T JUST WRITE CODE. I ORCHESTRATE INTELLIGENCE.");
    const tagline = container.querySelector("[data-hero-tagline]");
    expect(tagline?.tagName).toBe("P");
    expect(tagline).toHaveTextContent(en.hero2.tagline);
    expect(screen.getAllByText(en.hero2.tagline)).toHaveLength(1);
    expect(tagline?.closest("h1, h2, h3, h4, h5, h6")).toBeNull();
    expect(screen.queryByRole("heading", { name: en.hero2.tagline })).not.toBeInTheDocument();
  });

  it("marks the English tagline lang=en in the Indonesian view (WCAG 3.1.2)", () => {
    const { container } = render(
      <LangProvider initial="id">
        <HeroSection />
      </LangProvider>,
    );
    expect(container.querySelector("[data-hero-tagline]")).toHaveAttribute("lang", "en");
    // The name is a proper noun in both languages: no lang override on the h1.
    expect(screen.getByRole("heading", { level: 1 })).not.toHaveAttribute("lang");
  });

  it("puts the name before the tagline in reading order", () => {
    const { container } = wrap(<HeroSection />);
    const h1 = screen.getByRole("heading", { level: 1 });
    const tagline = container.querySelector("[data-hero-tagline]") as Element;
    expect(h1.compareDocumentPosition(tagline) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("has a primary CTA to #archives and a secondary CTA to #connect", () => {
    wrap(<HeroSection />);
    expect(screen.getByRole("link", { name: new RegExp(en.hero2.ctaProjects) })).toHaveAttribute(
      "href",
      "#archives",
    );
    expect(screen.getByRole("link", { name: new RegExp(en.hero2.ctaContact) })).toHaveAttribute(
      "href",
      "#connect",
    );
  });

  it("shows the operator name, title, intro and every status indicator", () => {
    wrap(<HeroSection />);
    expect(screen.getByText(DATA.profile.name)).toBeInTheDocument();
    expect(screen.getAllByText(en.hero2.title).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(en.hero2.intro)).toBeInTheDocument();
    const status = screen.getByRole("list", { name: /status/i });
    for (const s of en.hero2.status) {
      expect(within(status).getByText(s)).toBeInTheDocument();
    }
  });

  it("renders the static core fallback as a labelled image", () => {
    wrap(<HeroSection />);
    expect(screen.getByRole("img", { name: en.a11y.coreImage })).toBeInTheDocument();
  });

  it("mounts a provided core node in the core slot in place of the built-in fallback", () => {
    // The core node owns its fallback (IntelligenceCore renders CoreFallback itself), so the
    // hero does not stack a second labelled image under it.
    const { container } = wrap(<HeroSection core={<div data-testid="live-core" />} />);
    const slot = container.querySelector("[data-core-slot]");
    expect(slot).toContainElement(screen.getByTestId("live-core"));
    expect(screen.queryByRole("img", { name: en.a11y.coreImage })).not.toBeInTheDocument();
  });

  it("keeps the headline in the DOM while the boot overlay is still running", () => {
    vi.useFakeTimers();
    try {
      wrap(
        <>
          <BootSequence onDone={() => {}} />
          <HeroSection ready={false} />
        </>,
      );
      expect(screen.getByRole("button", { name: en.hero2.skipBoot })).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 1, name: DATA.profile.name }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: new RegExp(en.hero2.ctaProjects) }),
      ).toBeInTheDocument();
    } finally {
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
    }
  });

  it("keeps decorative orbit/annotation layers hidden from assistive tech", () => {
    const { container } = wrap(<HeroSection />);
    const decor = container.querySelector("[data-orbital-decor]");
    expect(decor).not.toBeNull();
    expect(decor?.closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("renders in Indonesian too", () => {
    render(
      <LangProvider initial="id">
        <HeroSection />
      </LangProvider>,
    );
    expect(screen.getByRole("region", { name: DICT.id.sections.hero.title })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: new RegExp(DICT.id.hero2.ctaProjects) }),
    ).toHaveAttribute("href", "#archives");
  });

  it("renders without motion under reduced motion", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      wrap(<HeroSection />);
      expect(
        screen.getByRole("heading", { level: 1, name: DATA.profile.name }),
      ).toBeInTheDocument();
    } finally {
      restore();
    }
  });
});

describe("HeroSection ready contract", () => {
  beforeEach(() => {
    MotionGlobalConfig.skipAnimations = true;
  });

  afterEach(() => {
    MotionGlobalConfig.skipAnimations = false;
  });

  const introWrapper = () => screen.getByText(en.hero2.intro).parentElement as HTMLElement;

  it("holds secondary content while not ready and reveals it when ready flips", async () => {
    const { rerender } = wrap(<HeroSection ready={false} />);
    expect(screen.getByRole("heading", { level: 1, name: DATA.profile.name })).toBeInTheDocument();
    expect(introWrapper().style.opacity).toBe("0");
    rerender(
      <LangProvider initial="en">
        <HeroSection ready />
      </LangProvider>,
    );
    await waitFor(() => expect(introWrapper().style.opacity).toBe("1"));
  });

  it("does not remount the name or the tagline when ready flips (no double mount)", () => {
    const { container, rerender } = wrap(<HeroSection ready={false} />);
    const nameChar = container.querySelector("[data-name-char]");
    const typedChar = container.querySelector("[data-type-char]");
    expect(nameChar).not.toBeNull();
    expect(typedChar).not.toBeNull();
    rerender(
      <LangProvider initial="en">
        <HeroSection ready />
      </LangProvider>,
    );
    expect(container.querySelector("[data-name-char]")).toBe(nameChar);
    expect(container.querySelector("[data-type-char]")).toBe(typedChar);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(DATA.profile.name);
  });

  it("reveals everything when ready is omitted", async () => {
    wrap(<HeroSection />);
    await waitFor(() => expect(introWrapper().style.opacity).toBe("1"));
    expect(
      screen.getByRole("link", { name: new RegExp(en.hero2.ctaProjects) }),
    ).toBeInTheDocument();
  });
});

describe("HeroSection motion", () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it("drifts the grid and floats the annotation labels only through the motion-on variant", () => {
    const { container } = wrap(<HeroSection />);
    expect(container.querySelector("[data-grid-drift]")?.className).toContain(
      "motion-on:animate-[grid-drift",
    );
    const labels = container.querySelectorAll("[data-float-label]");
    expect(labels).toHaveLength(2);
    for (const l of labels) expect(l.className).toContain("motion-on:animate-[float-y");
    expect(container.querySelector("[data-parallax='decor']")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("types the tagline out and replays the name reveal when Motion is switched on", () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { container } = render(
        <MotionProvider>
          <GrabMotion />
          <LangProvider initial="en">
            <HeroSection />
          </LangProvider>
        </MotionProvider>,
      );
      expect(container.querySelectorAll("[data-name-char]")).toHaveLength(0);
      expect(container.querySelectorAll("[data-type-char]")).toHaveLength(0);
      act(() => grabbed.api?.setMode("on"));
      expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("on");
      expect(container.querySelectorAll("[data-name-char]").length).toBeGreaterThan(0);
      expect(container.querySelectorAll("[data-type-char]").length).toBeGreaterThan(0);
      expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(DATA.profile.name);
    } finally {
      restore();
    }
  });
});
