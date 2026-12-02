import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import type { Certification, Project } from "../../types/portfolio";
import { ModalsProvider, useModals } from "../useModals";

const wrapper = ({ children }: { children: ReactNode }) => (
  <ModalsProvider>{children}</ModalsProvider>
);

describe("useModals", () => {
  it("opens and closes modals", () => {
    const { result } = renderHook(() => useModals(), { wrapper });
    act(() => result.current.openProject({ title: "p" } as unknown as Project));
    expect(result.current.project).not.toBeNull();
    act(() => result.current.openCert({ name: "c" } as unknown as Certification));
    expect(result.current.cert).not.toBeNull();
    act(() => result.current.openContact());
    expect(result.current.contactOpen).toBe(true);
    act(() => result.current.closeAll());
    expect(result.current.project).toBeNull();
    expect(result.current.cert).toBeNull();
    expect(result.current.contactOpen).toBe(false);
  });

  it("throws outside provider", () => {
    expect(() => renderHook(() => useModals())).toThrow(/ModalsProvider/);
  });
});
