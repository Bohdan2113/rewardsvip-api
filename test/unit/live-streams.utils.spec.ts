import { Prisma } from '@app/common/prisma/.generated/client';
import { describe, expect, it, vi } from 'vitest';
import {
  isRetriableStreamCommitError,
  runWithBoundedConcurrency,
  runWithTransientPrismaRetry,
} from '../../src/live-streams/live-streams.utils';

const knownError = (code: string, meta?: Record<string, unknown>): Prisma.PrismaClientKnownRequestError => {
  const error = Object.assign(new Error(code), { code, meta, clientVersion: 'test' });
  Object.setPrototypeOf(error, Prisma.PrismaClientKnownRequestError.prototype);
  return error as Prisma.PrismaClientKnownRequestError;
};

describe('runWithBoundedConcurrency', () => {
  it('runs every item and resolves when all succeed', async () => {
    const seen: number[] = [];
    await runWithBoundedConcurrency([1, 2, 3, 4, 5], 2, async (n) => {
      seen.push(n);
    });
    expect(seen.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('never exceeds the concurrency limit', async () => {
    let active = 0;
    let maxActive = 0;
    await runWithBoundedConcurrency(
      Array.from({ length: 20 }, (_, i) => i),
      3,
      async () => {
        active++;
        maxActive = Math.max(maxActive, active);
        await new Promise((r) => setTimeout(r, 5));
        active--;
      },
    );
    expect(maxActive).toBeLessThanOrEqual(3);
  });

  it('one failure does not block the other items, and throws AggregateError at the end', async () => {
    const completed: number[] = [];
    await expect(
      runWithBoundedConcurrency([1, 2, 3], 3, async (n) => {
        if (n === 2) throw new Error('boom');
        completed.push(n);
      }),
    ).rejects.toBeInstanceOf(AggregateError);
    expect(completed.sort()).toEqual([1, 3]);
  });
});

describe('isRetriableStreamCommitError', () => {
  it('treats P2028 as retriable', () => {
    expect(isRetriableStreamCommitError(knownError('P2028'))).toBe(true);
  });

  it('treats P2002 on the (provider, creator_id, created_at) key as retriable', () => {
    expect(
      isRetriableStreamCommitError(knownError('P2002', { target: ['provider', 'creator_id', 'created_at'] })),
    ).toBe(true);
  });

  it('does not treat P2002 on a different constraint as retriable', () => {
    expect(isRetriableStreamCommitError(knownError('P2002', { target: ['email'] }))).toBe(false);
  });

  it('does not treat a plain error as retriable', () => {
    expect(isRetriableStreamCommitError(new Error('validation'))).toBe(false);
  });
});

describe('runWithTransientPrismaRetry', () => {
  it('retries a P2028 once then succeeds (2 attempts)', async () => {
    const fn = vi.fn().mockRejectedValueOnce(knownError('P2028')).mockResolvedValueOnce('ok');
    await expect(runWithTransientPrismaRetry(fn)).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('retries a live_streams unique-key race then succeeds', async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(knownError('P2002', { target: ['provider', 'creator_id', 'created_at'] }))
      .mockResolvedValueOnce('ok');
    await expect(runWithTransientPrismaRetry(fn)).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('does not retry a non-retriable error (single attempt)', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('validation'));
    await expect(runWithTransientPrismaRetry(fn)).rejects.toThrow('validation');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('gives up after maxAttempts when P2028 persists', async () => {
    const fn = vi.fn().mockRejectedValue(knownError('P2028'));
    await expect(runWithTransientPrismaRetry(fn, { maxAttempts: 3 })).rejects.toMatchObject({ code: 'P2028' });
    expect(fn).toHaveBeenCalledTimes(3);
  });
});
