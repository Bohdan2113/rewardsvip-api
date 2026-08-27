const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export type FetchWithRetryOptions = {
  maxAttempts?: number;
  backoffMs?: number;
};

export async function fetchWithRetry<T>(fn: () => Promise<T>, options: FetchWithRetryOptions = {}): Promise<T> {
  const maxAttempts = options.maxAttempts ?? 3;
  const backoffMs = options.backoffMs ?? 500;

  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts - 1) {
        await sleep(backoffMs);
      }
    }
  }

  throw lastError;
}
