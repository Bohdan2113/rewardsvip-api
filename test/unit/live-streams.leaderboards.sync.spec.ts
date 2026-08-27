import { LiveStreamLeaderboardRule } from '@app/common/prisma/.generated/enums';
import { Decimal, skip } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { QueueLeaderboardsTask } from '../../src/live-streams/live-streams.enum';
import { LiveStreamsLeaderboardsCommonService } from '../../src/live-streams/services/common/live-streams-leaderboards.common.service';

const withLock = {
  options: { lockKeyPrefix: 'custom' },
  runWithLock: (_k: string, _t: number, _w: unknown, cb: () => unknown) => cb(),
};

const baseLeaderboard = {
  id: 'lb-1',
  creatorId: 'creator-1',
  rules: [] as LiveStreamLeaderboardRule[],
  positionsTotalCount: 10,
  startedAt: new Date('2026-01-01T00:00:00.000Z'),
  endedAt: new Date('2026-12-31T00:00:00.000Z'),
  records: [] as Array<{
    userId: string | null;
    order: number;
    orderPrevious: number | null;
    orderPreviousUpdatedAt: Date;
    pointsPrevious: unknown;
  }>,
};

describe('LiveStreamsLeaderboardsCommonService.syncAllActiveLeaderboards', () => {
  it('uses one transaction and syncs each active board through the same tx client', async () => {
    const tx = {} as never;
    const prisma = {
      $: {
        liveStreamLeaderboard: {
          findMany: vi.fn().mockResolvedValue([{ id: 'lb-1' }, { id: 'lb-2' }]),
        },
        $transaction: vi.fn(async (cb: (client: unknown) => Promise<unknown>) => cb(tx)),
      },
    };

    const service = new LiveStreamsLeaderboardsCommonService(
      {} as never,
      prisma as never,
      {} as never,
      {} as never,
      {} as never,
    );
    (service as unknown as { murlockServiceDecorator: unknown }).murlockServiceDecorator = withLock;

    const syncSpy = vi.spyOn(service, 'syncLeaderboard').mockResolvedValue(undefined);

    await service.syncAllActiveLeaderboards();

    expect(prisma.$.liveStreamLeaderboard.findMany).toHaveBeenCalledOnce();
    expect(prisma.$.$transaction).toHaveBeenCalledOnce();
    expect(syncSpy).toHaveBeenCalledTimes(2);
    expect(syncSpy.mock.calls[0]).toEqual(['lb-1', tx]);
    expect(syncSpy.mock.calls[1]).toEqual(['lb-2', tx]);
  });
});

describe('LiveStreamsLeaderboardsCommonService.syncLeaderboard', () => {
  it('applies leaderboard writes through provided tx and emits websocket update', async () => {
    const leaderboard = {
      ...baseLeaderboard,
      records: [
        {
          userId: 'u1',
          order: 2,
          orderPrevious: 2,
          orderPreviousUpdatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          pointsPrevious: 20,
        },
      ],
    };

    const tx = {
      liveStreamLeaderboard: {
        findUniqueOrThrow: vi.fn().mockResolvedValue(leaderboard),
        update: vi.fn().mockResolvedValue({}),
      },
      liveStreamLeaderboardExclude: {
        findMany: vi.fn().mockResolvedValue([]),
      },
      liveStreamWatch: {
        groupBy: vi.fn().mockResolvedValue([{ userId: 'u1', _sum: { points: 100 } }]),
      },
      user: {
        findMany: vi.fn().mockResolvedValue([{ id: 'u1', username: 'alice' }]),
      },
      liveStreamLeaderboardRecord: {
        deleteMany: vi.fn().mockResolvedValue({}),
        updateMany: vi.fn().mockResolvedValue({}),
        createMany: vi.fn().mockResolvedValue({}),
      },
    };

    const webSockets = {
      sendToAll: vi.fn().mockResolvedValue(undefined),
    };

    const service = new LiveStreamsLeaderboardsCommonService(
      {} as never,
      {} as never,
      webSockets as never,
      {} as never,
      {} as never,
    );
    (service as unknown as { murlockServiceDecorator: unknown }).murlockServiceDecorator = withLock;

    await service.syncLeaderboard('lb-1', tx as never);

    expect(tx.liveStreamLeaderboard.findUniqueOrThrow).toHaveBeenCalledOnce();
    expect(tx.liveStreamLeaderboardExclude.findMany).toHaveBeenCalledOnce();
    expect(tx.liveStreamWatch.groupBy).toHaveBeenCalledOnce();
    expect(tx.user.findMany).toHaveBeenCalledOnce();

    expect(tx.liveStreamLeaderboard.update).toHaveBeenCalledWith({
      where: { id: 'lb-1' },
      data: { positionsTotalPoints: new Decimal(100) },
    });
    expect(tx.liveStreamLeaderboardRecord.deleteMany).toHaveBeenCalledWith({
      where: { leaderboardId: 'lb-1', order: { lte: 1 } },
    });
    expect(tx.liveStreamLeaderboardRecord.updateMany).toHaveBeenCalledWith({
      where: { leaderboardId: 'lb-1', order: { gt: 1 } },
      data: { userId: null, username: null, points: 0 },
    });
    expect(tx.liveStreamLeaderboardRecord.createMany).toHaveBeenCalledOnce();
    expect(webSockets.sendToAll).toHaveBeenCalledWith('LIVE_STREAM_LEADERBOARD_UPDATED', { id: 'lb-1' });
  });

  it('keeps previous fields with Prisma.skip when last previous update is fresh', async () => {
    const recent = new Date(Date.now() - 30 * 60 * 1000);
    const tx = {
      liveStreamLeaderboard: {
        findUniqueOrThrow: vi.fn().mockResolvedValue({
          ...baseLeaderboard,
          records: [
            { userId: 'u1', order: 5, orderPrevious: null, orderPreviousUpdatedAt: recent, pointsPrevious: null },
          ],
        }),
        update: vi.fn().mockResolvedValue({}),
      },
      liveStreamLeaderboardExclude: { findMany: vi.fn().mockResolvedValue([]) },
      liveStreamWatch: { groupBy: vi.fn().mockResolvedValue([{ userId: 'u1', _sum: { points: 10 } }]) },
      user: { findMany: vi.fn().mockResolvedValue([{ id: 'u1', username: 'alice' }]) },
      liveStreamLeaderboardRecord: {
        deleteMany: vi.fn().mockResolvedValue({}),
        updateMany: vi.fn().mockResolvedValue({}),
        createMany: vi.fn().mockResolvedValue({}),
      },
    };

    const service = new LiveStreamsLeaderboardsCommonService(
      {} as never,
      {} as never,
      { sendToAll: vi.fn().mockResolvedValue(undefined) } as never,
      {} as never,
      {} as never,
    );
    (service as unknown as { murlockServiceDecorator: unknown }).murlockServiceDecorator = withLock;

    await service.syncLeaderboard('lb-1', tx as never);

    const created = tx.liveStreamLeaderboardRecord.createMany.mock.calls[0][0].data[0];
    expect(created.orderPrevious).toBe(skip);
    expect(created.pointsPrevious).toBe(skip);
  });
});

describe('LiveStreamsLeaderboardsProcessor routing', () => {
  it('SYNC_LEADERBOARDS delegates to syncAllActiveLeaderboards', async () => {
    const { LiveStreamsLeaderboardsProcessor } =
      await import('../../src/live-streams/processors/common/leaderboards.processor');

    const leaderboardsCommonService = {
      syncAllActiveLeaderboards: vi.fn().mockResolvedValue(undefined),
      startLeaderboard: vi.fn().mockResolvedValue(undefined),
      completeLeaderboard: vi.fn().mockResolvedValue(undefined),
    };

    const processor = new LiveStreamsLeaderboardsProcessor(
      {} as never,
      {} as never,
      leaderboardsCommonService as never,
    );

    await processor.process({ name: QueueLeaderboardsTask.SYNC_LEADERBOARDS, data: {} } as never);

    expect(leaderboardsCommonService.syncAllActiveLeaderboards).toHaveBeenCalledOnce();
  });
});

beforeEach(() => {
  vi.clearAllMocks();
});
