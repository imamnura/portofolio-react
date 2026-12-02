import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA, DICT } from "../../../../constants";
import { LangProvider, useLang } from "../../../../hooks/useLang";
import { ModalsProvider, useModals } from "../../../../hooks/useModals";
import { mockMatchMedia } from "../../../../test/mockMedia";
import { ConnectSection } from "../ConnectSection";
import { COPY_RESET_MS, CopyEmailButton } from "../CopyEmailButton";

const p = DATA.profile;
let restore: () => void;

function ContactProbe() {
  const { contactOpen } = useModals();
  return <output data-testid="contact-open">{String(contactOpen)}</output>;
}

function LangSwitch() {
  const { setLang } = useLang();
  return (
    <button type="button" onClick={() => setLang("en")}>
      switch-en
    </button>
  );
}

function wrap(lang: "en" | "id" = "en") {
  return render(
    <LangProvider initial={lang}>
      <ModalsProvider>
        <LangSwitch />
        <ContactProbe />
        <ConnectSection />
      </ModalsProvider>
    </LangProvider>,
  );
}

function setClipboard(value: unknown) {
  Object.defineProperty(window.navigator, "clipboard", {
    value,
    configurable: true,
    writable: true,
  });
}

beforeEach(() => {
  restore = mockMatchMedia(["prefers-reduced-motion"]);
});
afterEach(() => {
  restore();
  vi.useRealTimers();
});

describe("ConnectSection", () => {
  it("renders the section with the connect id and the headline as a heading", () => {
    const { container } = wrap("en");
    expect(container.querySelector("section#connect")).not.toBeNull();
    expect(
      screen.getByRole("heading", { level: 2, name: DICT.en.sections.connect.title }),
    ).toBeInTheDocument();
    const headline = screen.getByRole("heading", { level: 3 });
    expect(headline).toHaveAccessibleName(DICT.en.connect2.headline);
    expect(screen.getByText(DICT.en.connect2.body)).toBeInTheDocument();
  });

  it("renders all five contact links with hrefs from DATA.profile", () => {
    wrap("en");
    const links = screen.getAllByRole("link");
    const byHref = (href: string) => links.find((a) => a.getAttribute("href") === href);

    const mail = byHref(`mailto:${p.email}`);
    expect(mail).toBeDefined();
    expect(mail).not.toHaveAttribute("target");
    expect(mail).not.toHaveAttribute("rel");

    for (const href of [p.linkedin, p.github, p.website, `https://wa.me/${p.wa}`]) {
      const a = byHref(href);
      expect(a, href).toBeDefined();
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
      expect(a).toHaveAccessibleName(expect.stringContaining(DICT.en.connect2.newTab));
    }
  });

  it("shows a decorative channel panel with a neutral status label", () => {
    wrap("en");
    expect(screen.getByText(DICT.en.connect2.channel)).toBeInTheDocument();
    expect(screen.getByText(DICT.en.connect2.status)).toBeInTheDocument();
    expect(screen.getByText(DICT.en.connect2.links)).toBeInTheDocument();
    expect(screen.queryByText(/encrypt|secure/i)).toBeNull();
  });

  it("opens the contact modal from the CTA", async () => {
    const user = userEvent.setup();
    wrap("en");
    expect(screen.getByTestId("contact-open")).toHaveTextContent("false");
    await user.click(screen.getByRole("button", { name: DICT.en.connect2.cta }));
    expect(screen.getByTestId("contact-open")).toHaveTextContent("true");
  });

  it("switches visible text from ID to EN", async () => {
    const user = userEvent.setup();
    wrap("id");
    expect(screen.getByRole("heading", { level: 3 })).toHaveAccessibleName(
      DICT.id.connect2.headline,
    );
    expect(screen.getByText(DICT.id.connect2.body)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.connect2.cta })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.connect2.copy })).toBeInTheDocument();
    expect(screen.getByText(DICT.id.connect2.labels.website)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "switch-en" }));

    expect(screen.getByRole("heading", { level: 3 })).toHaveAccessibleName(
      DICT.en.connect2.headline,
    );
    expect(screen.getByText(DICT.en.connect2.body)).toBeInTheDocument();
    expect(screen.queryByText(DICT.id.connect2.body)).toBeNull();
    expect(screen.getByRole("button", { name: DICT.en.connect2.cta })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.en.connect2.copy })).toBeInTheDocument();
    expect(screen.getByText(DICT.en.connect2.labels.website)).toBeInTheDocument();
  });

  it("renders with motion allowed without crashing", () => {
    restore();
    restore = mockMatchMedia([]);
    wrap("en");
    expect(screen.getByRole("heading", { level: 3 })).toHaveAccessibleName(
      DICT.en.connect2.headline,
    );
  });
});

describe("CopyEmailButton", () => {
  function renderButton() {
    return render(
      <LangProvider initial="en">
        <CopyEmailButton email={p.email} />
      </LangProvider>,
    );
  }
  const liveRegion = () => {
    const el = document.querySelector("[aria-live='polite']");
    if (!el) throw new Error("no live region");
    return el as HTMLElement;
  };

  // RTL's async wrapper around user-event waits on a real setTimeout, so the click runs on
  // real timers; fake timers are installed before the clipboard promise resolves.
  async function clickCopyThenFakeTimers() {
    let resolveWrite: () => void = () => {};
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve;
        }),
    );
    // user-event installs its own clipboard stub on setup, so ours goes in afterwards.
    const user = userEvent.setup();
    setClipboard({ writeText });
    const view = renderButton();
    expect(liveRegion()).toHaveTextContent("");
    await user.click(screen.getByRole("button", { name: DICT.en.connect2.copy }));
    expect(writeText).toHaveBeenCalledWith(p.email);
    expect(liveRegion()).toHaveTextContent("");
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await act(async () => {
      resolveWrite();
    });
    return view;
  }

  it("copies the email, announces it, then reverts after the timeout", async () => {
    await clickCopyThenFakeTimers();

    expect(within(liveRegion()).getByText(DICT.en.connect2.copied)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.en.connect2.copied })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(COPY_RESET_MS - 1);
    });
    expect(within(liveRegion()).getByText(DICT.en.connect2.copied)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(liveRegion()).toHaveTextContent("");
    expect(screen.getByRole("button", { name: DICT.en.connect2.copy })).toBeInTheDocument();
  });

  it("clears its timer on unmount", async () => {
    const { unmount } = await clickCopyThenFakeTimers();
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not throw and shows no confirmation when clipboard is unavailable", async () => {
    const user = userEvent.setup();
    setClipboard(undefined);
    renderButton();
    await user.click(screen.getByRole("button", { name: DICT.en.connect2.copy }));
    await act(async () => {});
    expect(liveRegion()).toHaveTextContent("");
    expect(screen.queryByText(DICT.en.connect2.copied)).toBeNull();
  });

  it("swallows a rejected writeText and shows no confirmation", async () => {
    const user = userEvent.setup();
    const onUnhandled = vi.fn();
    process.on("unhandledRejection", onUnhandled);
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    setClipboard({ writeText });
    renderButton();
    await user.click(screen.getByRole("button", { name: DICT.en.connect2.copy }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    process.off("unhandledRejection", onUnhandled);
    expect(writeText).toHaveBeenCalledWith(p.email);
    expect(onUnhandled).not.toHaveBeenCalled();
    expect(liveRegion()).toHaveTextContent("");
    expect(screen.queryByText(DICT.en.connect2.copied)).toBeNull();
  });
});
