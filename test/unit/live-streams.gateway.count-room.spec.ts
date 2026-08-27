import { describe, expect, it, vi } from 'vitest';

import { WebsocketRoomPrefix } from '../../src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from '../../src/live-streams/live-streams.gateway';

/**
 * countRoom feeds the onsite/logged-in viewer metrics, and since the
 * 2026-06-20 worker split it runs on the api-worker service, which hosts no
 * client sockets. Counting must therefore go through fetchSockets() — the only
 * room-membership API the sharded redis-adapter fans out cluster-wide.
 * allSockets() falls back to the base in-memory adapter (local sockets only)
 * and silently reports 0 from the worker: that regression zeroed
 * onsite_viewers in prod on 2026-07-01.
 */
describe('LiveStreamsGateway.countRoom', () => {
  const createGateway = (broadcast: Record<string, unknown>) => {
    const gateway = Object.create(LiveStreamsGateway.prototype) as LiveStreamsGateway;
    const server = { in: vi.fn().mockReturnValue(broadcast) };
    const logger = { warn: vi.fn() };

    Object.assign(gateway, { server, logger });

    return { gateway, server, logger };
  };

  it('counts room members cluster-wide, not just sockets local to this node', async () => {
    // Worker-split topology: both members live on remote (web) nodes, so the
    // local-only view of the room is empty.
    const broadcast = {
      fetchSockets: vi.fn().mockResolvedValue([{ id: 'remote-1' }, { id: 'remote-2' }]),
      allSockets: vi.fn().mockResolvedValue(new Set<string>()),
    };
    const { gateway, server } = createGateway(broadcast);

    await expect(gateway.countRoom(WebsocketRoomPrefix.PRESENCE, 'stream-1')).resolves.toBe(2);
    expect(server.in).toHaveBeenCalledWith(`${WebsocketRoomPrefix.PRESENCE}stream-1`);
  });

  it('returns 0 and warns when the adapter request fails', async () => {
    const broadcast = {
      fetchSockets: vi.fn().mockRejectedValue(new Error('timeout reached while waiting for fetchSockets response')),
      allSockets: vi.fn().mockRejectedValue(new Error('timeout reached while waiting for fetchSockets response')),
    };
    const { gateway, logger } = createGateway(broadcast);

    await expect(gateway.countRoom(WebsocketRoomPrefix.WATCH, 'stream-1')).resolves.toBe(0);
    expect(logger.warn).toHaveBeenCalledOnce();
  });
});
