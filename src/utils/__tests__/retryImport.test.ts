import { afterEach, describe, expect, it, vi } from "vitest";
import { retryImport } from "../retryImport";

afterEach(() => {
  vi.useRealTimers();
});

describe("retryImport", () => {
  it("resolves on the first try without waiting", async () => {
    const load = vi.fn().mockResolvedValue("module");
    await expect(retryImport(load)).resolves.toBe("module");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("retries a failed chunk fetch with a growing delay, then resolves", async () => {
    vi.useFakeTimers();
    const load = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch dynamically imported module"))
      .mockRejectedValueOnce(new TypeError("Failed to fetch dynamically imported module"))
      .mockResolvedValue("module");
    const result = retryImport(load, { retries: 2, delayMs: 100 });
    await vi.advanceTimersByTimeAsync(99);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(load).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(200);
    expect(load).toHaveBeenCalledTimes(3);
    await expect(result).resolves.toBe("module");
  });

  it("rejects with the last error once the retries are spent", async () => {
    const error = new TypeError("offline");
    const load = vi.fn().mockRejectedValue(error);
    await expect(retryImport(load, { retries: 2, delayMs: 1 })).rejects.toBe(error);
    expect(load).toHaveBeenCalledTimes(3);
  });
});
