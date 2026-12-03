import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { LangProvider, useLang } from "../useLang";

const wrapper = ({ children }: { children: ReactNode }) => <LangProvider>{children}</LangProvider>;

describe("useLang", () => {
  it("switches dictionary and html lang", () => {
    const { result } = renderHook(() => useLang(), { wrapper });
    expect(result.current.t.nav2.missions).toBe("Pengalaman");
    act(() => result.current.setLang("en"));
    expect(result.current.t.nav2.missions).toBe("Experience");
    expect(document.documentElement.lang).toBe("en");
  });

  it("throws outside provider", () => {
    expect(() => renderHook(() => useLang())).toThrow(/LangProvider/);
  });
});
