import { Prisma } from '@app/common/prisma/.generated/client';

/**
 * Runs `fn` over `items` with at most `concurrency` in flight at once, using a
 * fixed worker pool. Every item is attempted; failures are collected and thrown
 * together as an AggregateError after all items finish. This bounds the number
 * of concurrent Prisma interactive transactions (the root cause of the P2028
 * "transaction expired / not found" errors) without failing fast on the first
 * error the way a chunked Promise.all would.
 */
export async function runWithBoundedConcurrency<T>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<void>,
): Promise<void> {
  const failures: unknown[] = [];
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      try {
        await fn(items[index]);
      } catch (error) {
        failures.push(error);
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));

  if (failures.length > 0) {
    throw new AggregateError(failures, `${failures.length} stream upsert(s) failed`);
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function isP2028(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2028';
}

function isLiveStreamUniqueRace(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
    return false;
  }
  const target = error.meta?.target;
  if (Array.isArray(target)) {
    return target.includes('provider') && target.includes('creator_id') && target.includes('created_at');
  }
  return String(target ?? '').includes('provider');
}

/**
 * Transient errors safe to retry on a fresh interactive transaction:
 * - P2028: transaction expired / handle lost under pool pressure (prior tx rolled back).
 * - P2002 on the (provider, creator_id, created_at) unique key: a client-side
 *   upsert insert race; the retry takes the UPDATE path, which is idempotent for sync.
 * Validation errors, missing tokens, and P2002 on other constraints are NOT retriable.
 */
export function isRetriableStreamCommitError(error: unknown): boolean {
  return isP2028(error) || isLiveStreamUniqueRace(error);
}

export async function runWithTransientPrismaRetry<T>(
  fn: () => Promise<T>,
  opts: { maxAttempts?: number } = {},
): Promise<T> {
  const maxAttempts = opts.maxAttempts ?? 3;
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (!isRetriableStreamCommitError(error) || attempt === maxAttempts) {
        throw error;
      }
      await sleep(50 + Math.random() * 100);
    }
  }
  throw lastError;
}
