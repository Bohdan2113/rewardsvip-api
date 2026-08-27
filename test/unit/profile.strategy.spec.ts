import { describe, expect, it, vi } from 'vitest';
import { ProfileInternalStrategy } from '../../src/challenges/strategy/providers/internal/local-strategies/profile.strategy';

describe('ProfileInternalStrategy.reviewSystemProgress', () => {
  it('updates via the provided tx and does not open a nested transaction', async () => {
    const tx = {
      user: {
        findMany: vi.fn(async () => [
          { id: 'u1', avatarUrl: 'avatar.png', username: 'alice', oauthTokens: [{ id: 'oauth' }] },
        ]),
      },
      userChallengeProgress: {
        updateMany: vi.fn(async () => ({ count: 1 })),
      },
    };

    const prisma = {
      $: {
        $transaction: vi.fn(async () => {
          throw new Error('nested transaction should not be used');
        }),
      },
    };

    const service = new ProfileInternalStrategy(prisma as never, {} as never);

    await service.reviewSystemProgress(tx as never, [{ progress: [{ id: 'cp1', userId: 'u1' }] }] as never);

    expect(tx.user.findMany).toHaveBeenCalledTimes(1);
    expect(tx.userChallengeProgress.updateMany).toHaveBeenCalledTimes(1);
    expect(prisma.$.$transaction).not.toHaveBeenCalled();
  });
});
