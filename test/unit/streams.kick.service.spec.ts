import { describe, expect, it, vi } from 'vitest';
import { StreamsKickService } from '../../src/live-streams/services/kick/streams.kick.service';

type StreamsUpserter = { upsertStreams(streams: unknown[]): Promise<void> };

const makeStream = (overrides: Record<string, unknown> = {}) => ({
  slug: 'StreamerOne',
  started_at: new Date('2026-06-28T00:00:00.000Z'),
  stream_title: 'Live now',
  language: 'en',
  thumbnail: 'https://kick.com/thumb.jpg',
  viewer_count: 42,
  has_mature_content: false,
  category: { id: 999999 },
  broadcaster_user_id: 555,
  ...overrides,
});

describe('StreamsKickService two-phase upsert', () => {
  it('batches token lookup and omits unique-key fields from the update', async () => {
    const tx = {
      liveStream: {
        upsert: vi.fn().mockResolvedValue({
          id: 'live-stream-1',
          createdAt: new Date('2026-06-28T00:00:00.000Z'),
          updatedAt: new Date('2026-06-28T00:00:01.000Z'),
          creatorId: 'creator-1',
          isLive: true,
        }),
      },
      oAuthToken: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
      user: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    };

    const findMany = vi.fn().mockResolvedValue([{ userId: 'creator-1', accountSlug: 'streamerone' }]);
    const prisma = {
      $: {
        oAuthToken: { findMany },
        $transaction: vi.fn((callback) => callback(tx)),
      },
    };

    const service = new StreamsKickService(
      {} as never, // api
      prisma as never, // prisma
      { sendToLiveStreams: vi.fn() } as never, // webSockets
      {} as never, // chatsService
      {} as never, // liveMetrics
      { sendStreamStartedNotification: vi.fn() } as never, // sendStreamOnlineNotification
    ) as unknown as StreamsUpserter;

    await service.upsertStreams([makeStream()]);

    expect(findMany).toHaveBeenCalledTimes(1);

    const call = tx.liveStream.upsert.mock.calls[0][0];
    expect(call.create).toEqual(expect.objectContaining({ creatorId: 'creator-1' }));
    expect(call.update).not.toHaveProperty('creatorId');
    expect(call.update).not.toHaveProperty('provider');
    expect(call.update).not.toHaveProperty('createdAt');
  });

  it('throws AggregateError when a commit fails but still attempts the others', async () => {
    const tx = {
      liveStream: {
        upsert: vi
          .fn()
          .mockImplementation(({ where }: { where: { provider_creatorId_createdAt: { creatorId: string } } }) => {
            if (where.provider_creatorId_createdAt.creatorId === 'creator-2') {
              throw new Error('commit failed');
            }
            return {
              id: 'live-stream-1',
              createdAt: new Date('2026-06-28T00:00:00.000Z'),
              updatedAt: new Date('2026-06-28T00:00:00.000Z'),
              creatorId: 'creator-1',
              isLive: true,
            };
          }),
      },
      oAuthToken: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
      user: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    };

    const findMany = vi.fn().mockResolvedValue([
      { userId: 'creator-1', accountSlug: 'streamerone' },
      { userId: 'creator-2', accountSlug: 'streamertwo' },
    ]);
    const prisma = {
      $: {
        oAuthToken: { findMany },
        $transaction: vi.fn((callback) => callback(tx)),
      },
    };

    const service = new StreamsKickService(
      {} as never,
      prisma as never,
      { sendToLiveStreams: vi.fn() } as never,
      {} as never,
      {} as never,
      { sendStreamStartedNotification: vi.fn() } as never,
    ) as unknown as StreamsUpserter;

    await expect(
      service.upsertStreams([makeStream({ slug: 'StreamerOne' }), makeStream({ slug: 'StreamerTwo' })]),
    ).rejects.toBeInstanceOf(AggregateError);

    expect(tx.liveStream.upsert).toHaveBeenCalledTimes(2);
  });
});
