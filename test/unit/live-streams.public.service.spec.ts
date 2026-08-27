import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { LiveStreamsPublicService } from '../../src/live-streams/services/common/live-streams.public.service';

type KickMetadata = {
  playback_url?: string | null;
  livestream?: {
    is_live?: boolean;
    created_at?: string | null;
  } | null;
};

const metadataResponse = async function* (items: KickMetadata[]) {
  for (const item of items) {
    yield item;
  }
};

describe('LiveStreamsPublicService.findKickPlayback', () => {
  const createService = () => {
    const apiKickService = {
      metadata: vi.fn(),
    };
    const service = new LiveStreamsPublicService({} as never, apiKickService as never);
    const delay = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(service, 'delay', { value: delay });

    return { apiKickService, delay, service };
  };

  it('returns a valid playback URL even when Kick live metadata is stale', async () => {
    const { apiKickService, service } = createService();

    apiKickService.metadata.mockReturnValue(
      metadataResponse([
        {
          playback_url: 'https://stream.kick.example/live.m3u8',
          livestream: { is_live: false, created_at: '2026-06-27 13:19:26' },
        },
      ]),
    );

    await expect(service.findKickPlayback('ZenMasterEU')).resolves.toEqual({
      playbackUrl: 'https://stream.kick.example/live.m3u8',
      startTime: '2026-06-27 13:19:26',
    });

    expect(apiKickService.metadata).toHaveBeenCalledWith(['zenmastereu']);
  });

  it('retries transient Kick metadata misses before failing the stream', async () => {
    const { apiKickService, delay, service } = createService();

    apiKickService.metadata
      .mockReturnValueOnce(metadataResponse([{ playback_url: null, livestream: null }]))
      .mockReturnValueOnce(
        metadataResponse([
          {
            playback_url: 'https://stream.kick.example/live.m3u8',
            livestream: { is_live: true, created_at: '2026-06-27 13:19:26' },
          },
        ]),
      );

    await expect(service.findKickPlayback('zenmastereu')).resolves.toEqual({
      playbackUrl: 'https://stream.kick.example/live.m3u8',
      startTime: '2026-06-27 13:19:26',
    });

    expect(apiKickService.metadata).toHaveBeenCalledTimes(2);
    expect(delay).toHaveBeenCalledOnce();
  });

  it('throws not found after all playback lookup attempts miss', async () => {
    const { apiKickService, service } = createService();

    apiKickService.metadata
      .mockReturnValueOnce(metadataResponse([{ playback_url: null, livestream: null }]))
      .mockReturnValueOnce(metadataResponse([]))
      .mockReturnValueOnce(metadataResponse([{ playback_url: 'http://stream.kick.example/live.m3u8' }]));

    await expect(service.findKickPlayback('offline')).rejects.toBeInstanceOf(BadRequestException);

    expect(apiKickService.metadata).toHaveBeenCalledTimes(3);
  });
});
