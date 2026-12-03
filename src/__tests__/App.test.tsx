import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { BOOT_STORAGE_KEY } from "../components/sections/hero/BootSequence";
import { DATA } from "../constants/data";
import { DICT } from "../constants/dictionary";
import { SECTION_ORDER } from "../constants/sections";
import { MOTION_STORAGE_KEY } from "../hooks/useMotionPreference";
import { mockMatchMedia } from "../test/mockMedia";

// Never pull three / R3F into jsdom, even if a capability check were to pass.
vi.mock("../components/three/CoreScene", () => ({ default: () => null }));
// Lenis drives a rAF loop and touches layout APIs jsdom does not have.
vi.mock("lenis", () => ({
  default: class {
    raf() {}
    destroy() {}
  },
}));

const id = DICT.id;
const en = DICT.en;

// findBy waits stay well below the per-test limit so a slow wait reports its own failure.
const LAZY = { timeout: 5000 };

// Pre-load the lazy section modules so the first renderApp() does not pay the cold import
// cost inside the test timer.
beforeAll(async () => {
  await Promise.all([
    import("../components/sections/operator/OperatorSection"),
    import("../components/sections/arsenal/ArsenalSection"),
    import("../components/sections/missions/MissionsSection"),
    import("../components/sections/archives/ArchivesSection"),
    import("../components/sections/records/RecordsSection"),
    import("../components/sections/connect/ConnectSection"),
  ]);
}, 30_000);

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function renderApp() {
  const user = userEvent.setup();
  const utils = render(<App />);
  // Wait for the lazy sections so the assertions below see the whole page.
  await screen.findByRole("region", { name: id.sections.connect.title }, LAZY);
  return { user, ...utils };
}

beforeEach(() => {
  window.sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
});

afterEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
  document.documentElement.classList.remove("dark");
  vi.restoreAllMocks();
});

describe("App", { timeout: 15_000 }, () => {
  it("renders without a router: one main landmark, one h1, the hero eagerly", () => {
    render(<App />);
    const mains = document.querySelectorAll("main");
    expect(mains).toHaveLength(1);
    expect(mains[0]).toHaveAttribute("id", "main");
    expect(screen.getByRole("main")).toBe(mains[0]);
    // The hero is not lazy: it is there on the first render.
    expect(document.getElementById("hero")).toBeInTheDocument();
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveAccessibleName(DATA.profile.name);
    expect(screen.queryByRole("heading", { name: id.hero2.tagline })).not.toBeInTheDocument();
  });

  it("renders the seven sections inside main in SECTION_ORDER", async () => {
    await renderApp();
    const main = screen.getByRole("main");
    const ids = Array.from(main.querySelectorAll("section[id]"))
      .map((el) => el.id)
      .filter((sid) => (SECTION_ORDER as readonly string[]).includes(sid));
    expect(ids).toEqual([...SECTION_ORDER]);
    // Still a single h1 once every lazy section is in (section titles are h2).
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(DATA.profile.name);
  });

  it("makes the skip link the first focusable element, pointing at #main", async () => {
    const { user } = await renderApp();
    await user.tab();
    const skip = screen.getByRole("link", { name: id.a11y.skipToContent });
    expect(skip).toHaveFocus();
    expect(skip).toHaveAttribute("href", "#main");
  });

  it("switches the navbar language", async () => {
    const { user } = await renderApp();
    const nav = screen.getByRole("navigation", { name: id.a11y.mainNav });
    expect(within(nav).getByRole("link", { name: id.nav2.arsenal })).toBeInTheDocument();

    await user.click(within(nav).getByRole("button", { name: new RegExp(id.a11y.toggleLang) }));

    const navEn = screen.getByRole("navigation", { name: en.a11y.mainNav });
    expect(within(navEn).getByRole("link", { name: en.nav2.arsenal })).toBeInTheDocument();
    expect(within(navEn).queryByRole("link", { name: id.nav2.arsenal })).not.toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });

  it("lands a legacy #/skills link on the arsenal section", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    window.history.replaceState(null, "", "/#/skills");
    render(<App />);
    await screen.findByRole("region", { name: id.sections.arsenal.title }, LAZY);
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    const target = scroll.mock.contexts[0] as Element;
    expect(target.id).toBe("arsenal");
    expect(window.location.hash).toBe("#arsenal");
  });

  it("opens the contact dialog from the Connect CTA; Esc closes it and returns focus", async () => {
    const { user } = await renderApp();
    const connect = screen.getByRole("region", { name: id.sections.connect.title });
    const cta = within(connect).getByRole("button", { name: id.connect2.cta });
    cta.focus();
    await user.click(cta);

    const dialog = await screen.findByRole("dialog", { name: id.contactModal.title });
    expect(dialog).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: id.contactModal.title })).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(cta).toHaveFocus());
    expect(document.body.style.overflow).toBe("");
  });

  it("submits the contact form, shows success, then closes on its own", async () => {
    const { user } = await renderApp();
    const connect = screen.getByRole("region", { name: id.sections.connect.title });
    await user.click(within(connect).getByRole("button", { name: id.connect2.cta }));
    const dialog = await screen.findByRole("dialog", { name: id.contactModal.title });

    await user.type(within(dialog).getByLabelText(id.contactModal.name), "Ada");
    await user.type(within(dialog).getByLabelText(id.contactModal.email), "ada@example.com");
    await user.type(within(dialog).getByLabelText(id.contactModal.message), "Halo");

    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      act(() => {
        within(dialog)
          .getByRole("button", { name: id.contactModal.send })
          .closest("form")
          ?.requestSubmit();
      });
      expect(within(dialog).getByRole("button", { name: id.contactModal.sending })).toBeDisabled();
      act(() => vi.advanceTimersByTime(1500));
      expect(within(dialog).getByRole("status")).toHaveTextContent(id.contactModal.success);
      act(() => vi.advanceTimersByTime(3000 + 300));
    } finally {
      vi.useRealTimers();
    }
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: id.contactModal.title })).not.toBeInTheDocument(),
    );
  });

  it("opens the project dialog from a mission archive card", async () => {
    const { user } = await renderApp();
    const archives = screen.getByRole("region", { name: id.sections.archives.title });
    const first = DATA.projects[0];
    await user.click(
      within(archives).getByRole("button", {
        name: new RegExp(escapeRegExp(`${id.archives2.open}: ${first.title}`)),
      }),
    );
    expect(await screen.findByRole("dialog", { name: first.title })).toBeInTheDocument();
  });

  it("lets the visitor override an OS reduce request from the hint or the navbar", async () => {
    const restore = mockMatchMedia(["prefers-reduced-motion"]);
    try {
      const { user } = await renderApp();
      expect(document.documentElement.dataset.motion).toBe("off");
      const nav = screen.getByRole("navigation", { name: id.a11y.mainNav });
      const toggle = within(nav).getByRole("button", { name: new RegExp(`^${id.motion.label}:`) });
      expect(toggle).toHaveAttribute("data-motion-mode", "system");
      expect(screen.getByText(id.motion.hint).closest("[role=status]")).not.toBeNull();

      await user.click(screen.getByRole("button", { name: id.motion.hintOn }));
      expect(document.documentElement.dataset.motion).toBe("on");
      expect(toggle).toHaveAttribute("data-motion-mode", "on");
      expect(screen.queryByText(id.motion.hint)).not.toBeInTheDocument();
    } finally {
      restore();
      window.localStorage.removeItem(MOTION_STORAGE_KEY);
    }
  });

  it("contains no legacy Uchiha theme copy", async () => {
    await renderApp();
    const text = document.body.textContent ?? "";
    for (const word of ["Sharingan", "Itachi", "Uchiha", "Genjutsu"]) {
      expect(text).not.toContain(word);
    }
  });
});
