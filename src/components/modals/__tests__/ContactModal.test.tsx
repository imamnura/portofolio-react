import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type FormEvent, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DICT } from "../../../constants";
import type { Lang } from "../../../constants/dictionary";
import { LangProvider } from "../../../hooks/useLang";
import { ContactModal, type ContactStatus } from "../ContactModal";

const t = DICT.en.contactModal;

function renderModal(
  contactStatus: ContactStatus,
  {
    lang = "en" as Lang,
    onClose = vi.fn(),
    onSubmit = vi.fn((e: FormEvent) => e.preventDefault()),
  } = {},
) {
  const utils = render(
    <LangProvider initial={lang}>
      <ContactModal onClose={onClose} contactStatus={contactStatus} onSubmit={onSubmit} />
    </LangProvider>,
  );
  return { ...utils, onClose, onSubmit };
}

/** A real backdrop press: mousedown and click both land on the backdrop. */
function pressBackdrop(dialog: HTMLElement) {
  const backdrop = dialog.parentElement!;
  fireEvent.mouseDown(backdrop);
  fireEvent.click(backdrop);
}

afterEach(() => {
  document.body.style.overflow = "";
});

describe("ContactModal — idle state", () => {
  it("is a modal dialog labelled by its title", () => {
    renderModal("idle");
    const dialog = screen.getByRole("dialog", { name: t.title });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("heading", { name: t.title })).toBeInTheDocument();
  });

  it("marks the English-only title lang=en in the Indonesian view (WCAG 3.1.2)", () => {
    renderModal("idle", { lang: "id" });
    expect(screen.getByRole("heading", { name: DICT.id.contactModal.title })).toHaveAttribute(
      "lang",
      "en",
    );
  });

  it("does not mark the title when the UI is English", () => {
    renderModal("idle");
    expect(screen.getByRole("heading", { name: t.title })).not.toHaveAttribute("lang");
  });

  it("renders required name, email and message fields", () => {
    renderModal("idle");
    expect(screen.getByLabelText(t.name)).toBeRequired();
    expect(screen.getByLabelText(t.email)).toHaveAttribute("type", "email");
    expect(screen.getByLabelText(t.message)).toBeRequired();
  });

  it("localizes labels in Indonesian", () => {
    renderModal("idle", { lang: "id" });
    expect(screen.getByLabelText(DICT.id.contactModal.name)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.contactModal.send })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: DICT.id.contactModal.close })).toBeInTheDocument();
  });

  it("calls onSubmit when the form is submitted", () => {
    const { onSubmit } = renderModal("idle");
    const form = screen.getByRole("button", { name: t.send }).closest("form")!;
    fireEvent.submit(form);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("calls onClose from the close button, Escape and the backdrop", () => {
    const { onClose } = renderModal("idle");
    fireEvent.click(screen.getByRole("button", { name: t.close }));
    fireEvent.keyDown(document, { key: "Escape" });
    pressBackdrop(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("does not close on clicks inside the dialog", () => {
    const { onClose } = renderModal("idle");
    fireEvent.click(screen.getByLabelText(t.name));
    fireEvent.click(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("ContactModal — submitting state", () => {
  it("disables all form fields and the submit button", () => {
    renderModal("submitting");
    expect(screen.getByLabelText(t.name)).toBeDisabled();
    expect(screen.getByLabelText(t.email)).toBeDisabled();
    expect(screen.getByLabelText(t.message)).toBeDisabled();
    expect(screen.getByRole("button", { name: new RegExp(t.sending, "i") })).toBeDisabled();
  });

  it("hides the close button and ignores Escape and backdrop clicks", () => {
    const { onClose } = renderModal("submitting");
    expect(screen.queryByRole("button", { name: t.close })).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    pressBackdrop(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("keeps focus inside the dialog while the submit button is disabled", () => {
    renderModal("submitting");
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });
});

describe("ContactModal — success state", () => {
  it("announces the thank-you message and hides the form", () => {
    renderModal("success");
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent(t.thankYou);
    expect(status).toHaveTextContent(t.success);
    expect(screen.queryByLabelText(t.name)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: t.send })).not.toBeInTheDocument();
  });
});

function Harness() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<ContactStatus>("idle");
  return (
    <LangProvider initial="en">
      <button type="button" onClick={() => setOpen(true)}>
        open contact
      </button>
      {open ? (
        <ContactModal
          contactStatus={status}
          onClose={() => setOpen(false)}
          onSubmit={(e) => {
            e.preventDefault();
            setStatus("submitting");
          }}
        />
      ) : null}
      <button type="button" onClick={() => setStatus("success")}>
        finish
      </button>
    </LangProvider>
  );
}

describe("ContactModal — focus management", () => {
  it("focuses the dialog on open, traps Tab and returns focus on close", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "open contact" });
    await user.click(opener);

    const close = screen.getByRole("button", { name: t.close });
    const send = screen.getByRole("button", { name: t.send });
    expect(document.activeElement).toBe(close);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(send);
    await user.tab();
    expect(document.activeElement).toBe(close);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText(t.name));

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(opener);
  });

  it("moves focus to the dialog while sending and to the close button on success", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "open contact" }));
    fireEvent.submit(screen.getByRole("button", { name: t.send }).closest("form")!);
    expect(document.activeElement).toBe(screen.getByRole("dialog"));

    fireEvent.click(screen.getByRole("button", { name: "finish" }));
    expect(screen.getByRole("status")).toHaveTextContent(t.thankYou);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: t.close }));
  });
});
