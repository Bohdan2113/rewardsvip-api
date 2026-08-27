import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { LiveStreamsAdminService } from '../../src/live-streams/services/common/live-streams.admin.service';

describe('LiveStreamsAdminService', () => {
  const createService = () => {
    const updatedMessage = { id: 'message-1', liveStreamId: 'stream-1', isPinned: true };
    const prisma = {
      $: {
        liveStreamMessage: {
          findFirst: vi.fn().mockResolvedValue({ id: 'message-1' }),
          update: vi.fn().mockResolvedValue(updatedMessage),
        },
      },
    };

    return {
      prisma,
      service: new LiveStreamsAdminService(prisma as never, {} as never, {} as never),
      updatedMessage,
    };
  };

  it('updates a message within the requested live stream', async () => {
    const { prisma, service, updatedMessage } = createService();

    await expect(
      service.updateLiveStreamMessage({ liveStreamId: 'stream-1', messageId: 'message-1' }, { isPinned: true }),
    ).resolves.toBe(updatedMessage);

    expect(prisma.$.liveStreamMessage.findFirst).toHaveBeenCalledWith({
      select: { id: true, creatorId: true },
      where: { id: 'message-1', liveStreamId: 'stream-1' },
    });
    expect(prisma.$.liveStreamMessage.update).toHaveBeenCalledOnce();
  });

  it('rejects a message that does not belong to the requested live stream', async () => {
    const { prisma, service } = createService();
    prisma.$.liveStreamMessage.findFirst.mockResolvedValueOnce(null);

    await expect(
      service.updateLiveStreamMessage({ liveStreamId: 'stream-1', messageId: 'message-1' }, { isPinned: true }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.$.liveStreamMessage.update).not.toHaveBeenCalled();
  });
});
