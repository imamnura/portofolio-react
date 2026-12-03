type RetryOptions = { retries?: number; delayMs?: number };

/**
 * Calls a dynamic `import()` and retries it when the chunk fetch fails (flaky network, a request
 * cancelled by the browser), waiting `delayMs`, then twice that, and so on. Rejects with the last
 * error when every attempt failed, so an error boundary can take over.
 */
export function retryImport<T>(
  load: () => Promise<T>,
  { retries = 2, delayMs = 400 }: RetryOptions = {},
): Promise<T> {
  return load().catch((error: unknown) => {
    if (retries <= 0) throw error;
    return new Promise<T>((resolve, reject) => {
      window.setTimeout(() => {
        retryImport(load, { retries: retries - 1, delayMs: delayMs * 2 }).then(resolve, reject);
      }, delayMs);
    });
  });
}
