import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LiveStreamsGateway } from '../../src/live-streams/live-streams.gateway';
import { LiveStreamsWatchpointsProcessor } from '../../src/live-streams/processors/common/watchpoints.processor';
import { QueueLeaderboardsTask } from '../../src/live-streams/live-streams.enum';

vi.mock('@sentry/nestjs', () => ({ captureException: vi.fn() }));

import * as Sentry from '@sentry/nestjs';

// Runs a MurLock-decorated method by wiring the mock lock service the decorator
// looks up on `this.murlockServiceDecorator`; `runWithLock` just invokes the body.
const withLock = {
  options: { lockKeyPrefix: 'custom' },
  runWithLock: (_k: string, _t: number, _w: unknown, cb: () => unknown) => cb(),
};

const createGatewayHarness = (streams: Array<{ id: string; creator: { id: string; isFaux: boolean } }>) => {
  const prisma = {
    $: {
      liveStream: { findMany: vi.fn().mockResolvedValue(streams) },
      liveStreamWatch: {
        createMany: vi.fn().mockReturnValue({ op: 'watch.createMany' }),
        updateMany: vi.fn().mockReturnValue({ op: 'watch.updateMany' }),
      },
      liveStreamUserLevel: {
        createMany: vi.fn().mockReturnValue({ op: 'level.createMany' }),
        updateMany: vi.fn().mockReturnValue({ op: 'level.updateMany' }),
      },
      $transaction: vi.fn().mockResolvedValue([]),
    },
  };

  const gateway = new LiveStreamsGateway(prisma as never, {} as never, {} as never, {} as never, {} as never);

  Object.assign(gateway as unknown as Record<string, unknown>, {
    murlockServiceDecorator: withLock,
    server: {
      in: vi.fn().mockReturnValue({ fetchSockets: vi.fn().mockResolvedValue([{ data: { id: 'user-1' } }]) }),
      to: vi.fn().mockReturnValue({ emit: vi.fn() }),
    },
  });

  return { gateway, prisma };
};

describe('LiveStreamsGateway.syncWatchTimesLocked', () => {
  const date = new Date('2026-07-02T00:06:00.000Z');

  it('persists watchpoints through a single batch transaction of four statements', async () => {
    const { gateway, prisma } = createGatewayHarness([{ id: 's1', creator: { id: 'c1', isFaux: false } }]);

    await gateway.syncWatchTimesLocked(date);

    expect(prisma.$.$transaction).toHaveBeenCalledOnce();

    // Batch form: an array of prepared statements, not an interactive callback.
    const batch = prisma.$.$transaction.mock.calls[0][0];
    expect(Array.isArray(batch)).toBe(true);
    expect(batch).toEqual([
      { op: 'watch.createMany' },
      { op: 'watch.updateMany' },
      { op: 'level.createMany' },
      { op: 'level.updateMany' },
    ]);

    expect(prisma.$.liveStreamWatch.updateMany).toHaveBeenCalledWith({
      where: { liveStreamId: 's1', userId: { in: ['user-1'] }, date: expect.any(Date) },
      data: { duration: { increment: 1 }, points: { increment: expect.anything() } },
    });
    expect(prisma.$.liveStreamUserLevel.updateMany).toHaveBeenCalledWith({
      where: { userId: { in: ['user-1'] }, creatorId: 'c1' },
      data: { watchPoints: { increment: expect.anything() } },
    });
  });

  it('does not fail the job when only some streams fail, but reports them to Sentry', async () => {
    const { gateway, prisma } = createGatewayHarness([
      { id: 's1', creator: { id: 'c1', isFaux: false } },
      { id: 's2', creator: { id: 'c2', isFaux: false } },
    ]);

    prisma.$.$transaction.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error('connection terminated'));

    await expect(gateway.syncWatchTimesLocked(date)).resolves.toBeUndefined();

    expect(Sentry.captureException).toHaveBeenCalledOnce();
    expect(Sentry.captureException).toHaveBeenCalledWith(expect.objectContaining({ message: 'connection terminated' }));
  });

  it('fails the job only when every stream failed (retry cannot double-credit)', async () => {
    const { gateway, prisma } = createGatewayHarness([
      { id: 's1', creator: { id: 'c1', isFaux: false } },
      { id: 's2', creator: { id: 'c2', isFaux: false } },
    ]);

    prisma.$.$transaction.mockRejectedValue(new Error('connection terminated'));

    await expect(gateway.syncWatchTimesLocked(date)).rejects.toThrowError(AggregateError);
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });

  it('bounds the number of streams persisted concurrently', async () => {
    const streams = Array.from({ length: 12 }, (_, index) => ({
      id: `s${index}`,
      creator: { id: `c${index}`, isFaux: false },
    }));
    const { gateway, prisma } = createGatewayHarness(streams);

    let inFlight = 0;
    let maxInFlight = 0;

    prisma.$.$transaction.mockImplementation(async () => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight -= 1;
      return [];
    });

    await gateway.syncWatchTimesLocked(date);

    expect(prisma.$.$transaction).toHaveBeenCalledTimes(12);
    expect(maxInFlight).toBeLessThanOrEqual(5);
  });
});

describe('LiveStreamsWatchpointsProcessor.onModuleInit', () => {
  it('removes the job scheduler before upserting so a restart always resumes the cadence', async () => {
    const events: string[] = [];

    const queue = {
      removeJobScheduler: vi.fn(async () => {
        events.push('remove');
      }),
      upsertJobScheduler: vi.fn(async () => {
        events.push('upsert');
      }),
    };

    const processor = new LiveStreamsWatchpointsProcessor(queue as never, {} as never, {} as never);

    await processor.onModuleInit();

    expect(events).toEqual(['remove', 'upsert']);
    expect(queue.removeJobScheduler).toHaveBeenCalledWith(QueueLeaderboardsTask.SYNC_WATCHPOINTS);
    expect(queue.upsertJobScheduler).toHaveBeenCalledWith(
      QueueLeaderboardsTask.SYNC_WATCHPOINTS,
      { pattern: expect.any(String) },
      { name: QueueLeaderboardsTask.SYNC_WATCHPOINTS },
    );
  });
});

// Keep beforeEach reset explicit even though vitest config clears mocks.
beforeEach(() => {
  vi.clearAllMocks();
});
