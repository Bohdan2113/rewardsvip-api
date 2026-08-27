import { describe, expect, it, vi } from 'vitest';

import { ApiTwitchService } from '../../src/live-streams/services/twitch/api.twitch.service';

type TwitchClientHarness = {
  client: {
    users: {
      getUsersByNames: ReturnType<typeof vi.fn>;
    };
  };
};

describe('ApiTwitchService channels', () => {
  const createService = () => {
    const service = new ApiTwitchService({ get: vi.fn(() => 'test') } as never, {} as never, {} as never);
    const getUsersByNames = vi.fn(async (chunk: string[]) => chunk.map((name) => ({ name })));

    (service as unknown as TwitchClientHarness).client.users.getUsersByNames = getUsersByNames;

    return { service, getUsersByNames };
  };

  it('yields the same slug chunk that was fetched from Twitch', async () => {
    const { service, getUsersByNames } = createService();
    const slugs = Array.from({ length: 45 }, (_, index) => `streamer-${index + 1}`);
    const expectedChunks = [slugs.slice(0, 20), slugs.slice(20, 40), slugs.slice(40)];
    const yieldedBatches: string[][] = [];

    for await (const [batch, channels] of service.channels(slugs)) {
      yieldedBatches.push(batch);
      expect(channels.map((channel) => channel.name)).toEqual(batch);
    }

    expect(getUsersByNames).toHaveBeenCalledTimes(3);
    expect(getUsersByNames).toHaveBeenNthCalledWith(1, expectedChunks[0]);
    expect(getUsersByNames).toHaveBeenNthCalledWith(2, expectedChunks[1]);
    expect(getUsersByNames).toHaveBeenNthCalledWith(3, expectedChunks[2]);
    expect(yieldedBatches).toEqual(expectedChunks);
  });
});
