import { describe, expect, it, vi } from 'vitest';
import { UsersNotificationsService } from '../../src/users/services/users.notifications.service';

describe('UsersNotificationsService.sendEmailChangedNotification', () => {
  it('uses provided old email and tx read without global prisma lookup', async () => {
    const tx = {
      user: {
        findUniqueOrThrow: vi.fn(async () => ({ id: 'u1', email: 'new@mail.com' })),
      },
    };

    const prisma = {
      $: {
        user: {
          findUniqueOrThrow: vi.fn(async () => {
            throw new Error('global prisma should not be used');
          }),
        },
      },
    };

    const config = { get: vi.fn(() => 'https://app.rewards.vip') };
    const notificationService = { sendStandardNotification: vi.fn(async () => undefined) };

    const service = new UsersNotificationsService(prisma as never, config as never, notificationService as never);

    await service.sendEmailChangedNotification({ id: 'u1' }, 'old@mail.com', tx as never);

    expect(tx.user.findUniqueOrThrow).toHaveBeenCalledTimes(1);
    expect(prisma.$.user.findUniqueOrThrow).not.toHaveBeenCalled();
    expect(notificationService.sendStandardNotification).toHaveBeenCalledWith(
      expect.anything(),
      {},
      expect.objectContaining({ oldEmail: 'old@mail.com', newEmail: 'new@mail.com' }),
      ['u1'],
      tx,
    );
  });
});
