import crypto from 'crypto';
import { describe, expect, it, vi } from 'vitest';
import { FileType } from '../../src/files/files.enum';
import { StreamsTwitchService } from '../../src/live-streams/services/twitch/streams.twitch.service';

// Exposes the private resolveThumbnailUrl seam for focused testing.
type ThumbnailResolver = { resolveThumbnailUrl(stream: unknown): Promise<string> };
type StreamsUpserter = { upsertStreams(streams: unknown[]): Promise<void> };

describe('StreamsTwitchService thumbnail resilience', () => {
  const SOURCE_URL = 'https://static-cdn.twitch.tv/previews/streamer1-1280x720.jpg';

  const createService = (uploadFileViaUrl: ReturnType<typeof vi.fn>) => {
    const filesService = { uploadFileViaUrl };
    const service = new StreamsTwitchService(
      {} as never, // api
      {} as never, // prisma
      filesService as never,
      {} as never, // webSockets
      {} as never, // chatsService
      {} as never, // sendStreamOnlineNotification
      {} as never, // liveMetrics
    );
    const stream = { id: crypto.randomUUID(), userName: 'streamer1', getThumbnailUrl: vi.fn(() => SOURCE_URL) };
    return { service: service as unknown as ThumbnailResolver, filesService, stream };
  };

  it('returns the uploaded GCS key when the upload succeeds', async () => {
    const upload = vi.fn().mockResolvedValue('live-stream/abc.jpg');
    const { service, stream } = createService(upload);

    await expect(service.resolveThumbnailUrl(stream)).resolves.toBe('live-stream/abc.jpg');

    const hash = crypto.createHash('md5').update(stream.id).digest('base64url');
    expect(upload).toHaveBeenCalledWith(FileType.LIVE_STREAM, SOURCE_URL, hash);
  });

  it('falls back to the provider source URL when the upload fails (never throws)', async () => {
    const upload = vi.fn().mockRejectedValue(new Error('SYSTEM_GCS_ERROR'));
    const { service, stream } = createService(upload);

    // A failed thumbnail upload must not propagate — it would otherwise fail the
    // whole UPDATE_LIVE_STREAMS job and set provider_sync_ok{TWITCH}=0.
    await expect(service.resolveThumbnailUrl(stream)).resolves.toBe(SOURCE_URL);
    expect(upload).toHaveBeenCalledOnce();
  });
});

describe('StreamsTwitchService two-phase upsert', () => {
  const SOURCE_URL = 'https://static-cdn.twitch.tv/previews/streamer1-1280x720.jpg';

  const makeStream = (overrides: Record<string, unknown> = {}) => ({
    id: 'twitch-stream-id',
    userName: 'StreamerOne',
    userId: 123,
    startDate: new Date('2026-06-28T00:00:00.000Z'),
    title: 'Live now',
    tags: undefined,
    language: 'en',
    isMature: false,
    viewers: 42,
    gameId: 'not-casino',
    getThumbnailUrl: vi.fn().mockReturnValue(SOURCE_URL),
    ...overrides,
  });

  it('batches token lookup and creates streams through the creator relation, omitting unique-key fields from the update', async () => {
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

    const service = new StreamsTwitchService(
      {} as never,
      prisma as never,
      { uploadFileViaUrl: vi.fn().mockResolvedValue('live-stream/thumbnail.jpg') } as never,
      { sendToLiveStreams: vi.fn() } as never,
      {} as never,
      { sendStreamStartedNotification: vi.fn() } as never,
      {} as never,
    ) as unknown as StreamsUpserter;

    await service.upsertStreams([makeStream()]);

    expect(findMany).toHaveBeenCalledTimes(1);

    const call = tx.liveStream.upsert.mock.calls[0][0];
    expect(call.create).toEqual(expect.objectContaining({ creator: { connect: { id: 'creator-1' } }, tags: [] }));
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

    const service = new StreamsTwitchService(
      {} as never,
      prisma as never,
      { uploadFileViaUrl: vi.fn().mockResolvedValue('live-stream/thumbnail.jpg') } as never,
      { sendToLiveStreams: vi.fn() } as never,
      {} as never,
      { sendStreamStartedNotification: vi.fn() } as never,
      {} as never,
    ) as unknown as StreamsUpserter;

    await expect(
      service.upsertStreams([
        makeStream({ userName: 'StreamerOne' }),
        makeStream({ userName: 'StreamerTwo', id: 'twitch-stream-id-2' }),
      ]),
    ).rejects.toBeInstanceOf(AggregateError);

    expect(tx.liveStream.upsert).toHaveBeenCalledTimes(2);
  });
});
