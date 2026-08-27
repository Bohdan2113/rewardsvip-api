import { ChallengeChainChallenge } from '@app/common/prisma/.generated/client';
import { CreateChainArrayBody } from '../dto/request/body/chain/create.chain.body';

export function reorderChainChallenges(challenges: ChallengeChainChallenge[], payload: CreateChainArrayBody) {
  const orderResult = [...challenges];

  for (const { challengeId, order: newOrder } of payload.items) {
    const currentIndex = orderResult.findIndex((i) => i.challengeId === challengeId);
    if (currentIndex === -1) continue;

    const [moved] = orderResult.splice(currentIndex, 1);

    const targetIndex = Math.min(Math.max(newOrder, 0), orderResult.length);
    orderResult.splice(targetIndex, 0, moved);
  }

  return orderResult.map((item, index) => ({
    ...item,
    order: index,
  }));
}
