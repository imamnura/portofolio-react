import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDialog } from "../useDialog";

type PanelProps = { onClose: () => void; canClose?: boolean; empty?: boolean };

function Panel({ onClose, canClose, empty = false }: PanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(ref, { onClose, canClose });
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label="panel" tabIndex={-1}>
      {empty ? (
        <p>nothing focusable</p>
      ) : (
        <>
          <button type="button">first</button>
          <input aria-label="middle" />
          <button type="button" disabled>
            disabled
          </button>
          <button type="button" onClick={onClose}>
            last
          </button>
        </>
      )}
    </div>
  );
}

function Harness({ canClose, empty }: { canClose?: boolean; empty?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        opener
      </button>
      <button type="button">outside</button>
      {open ? <Panel onClose={() => setOpen(false)} canClose={canClose} empty={empty} /> : null}
    </>
  );
}

afterEach(() => {
  document.body.style.overflow = "";
});

describe("useDialog", () => {
  it("moves focus to the first focusable element on open", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "opener" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "first" }));
  });

  it("traps Tab and Shift+Tab inside the dialog, skipping disabled controls", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "opener" }));
    const first = screen.getByRole("button", { name: "first" });
    const middle = screen.getByRole("textbox", { name: "middle" });
    const last = screen.getByRole("button", { name: "last" });

    await user.tab();
    expect(document.activeElement).toBe(middle);
    await user.tab();
    expect(document.activeElement).toBe(last);
    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(last);
  });

  it("pulls focus back inside when it escaped the dialog", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "opener" }));
    screen.getByRole("button", { name: "outside" }).focus();
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "first" }));
  });

  it("focuses the dialog itself and keeps it there when nothing is focusable", async () => {
    const user = userEvent.setup();
    render(<Harness empty />);
    await user.click(screen.getByRole("button", { name: "opener" }));
    const dialog = screen.getByRole("dialog");
    expect(document.activeElement).toBe(dialog);
    await user.tab();
    expect(document.activeElement).toBe(dialog);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(dialog);
  });

  it("closes on Escape and returns focus to the opener", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "opener" });
    await user.click(opener);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(opener);
  });

  it("returns focus to the opener when closed by a button", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "opener" });
    await user.click(opener);
    await user.click(screen.getByRole("button", { name: "last" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(opener);
  });

  it("ignores Escape while canClose is false", async () => {
    const user = userEvent.setup();
    render(<Harness canClose={false} />);
    await user.click(screen.getByRole("button", { name: "opener" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("locks body scroll while open and restores the previous value", async () => {
    const user = userEvent.setup();
    document.body.style.overflow = "clip";
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "opener" }));
    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("clip");
  });

  it("is StrictMode-safe: focus, lock and restore still hold", async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <Harness />
      </StrictMode>,
    );
    const opener = screen.getByRole("button", { name: "opener" });
    await user.click(opener);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "first" }));
    expect(document.body.style.overflow).toBe("hidden");
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(opener);
  });

  it("uses the latest onClose and removes its listener on unmount", () => {
    const a = vi.fn();
    const b = vi.fn();
    const { rerender, unmount } = render(<Panel onClose={a} />);
    rerender(<Panel onClose={b} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(a).not.toHaveBeenCalled();
    expect(b).toHaveBeenCalledTimes(1);
    unmount();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(b).toHaveBeenCalledTimes(1);
  });
});
