import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { ChainMap } from '../types/progress.chain.type';
import { GroupedChallenges } from '../types/progress.payload';

export function getChainMap(providerChallenges: GroupedChallenges): ChainMap[] {
  const chains = new Map<string, ChainMap>();

  Object.entries(providerChallenges).forEach(([providerKey, challengeMap]) => {
    const provider = providerKey as ProviderEnum;

    challengeMap.challenges.forEach((challenge) => {
      const userProgress = challenge.userChallenges[0];
      const chainInfo = challenge.challengeChainChallenge?.[0]?.chain;

      if (!userProgress || !chainInfo) {
        return;
      }

      const chainEntry = chainInfo.challenges.find((c) =>
        c.challenge.userChallenges.some((uc) => uc.id === userProgress.id),
      );

      if (!chainEntry) {
        return;
      }

      if (!chains.has(chainInfo.id)) {
        chains.set(chainInfo.id, {
          chainId: chainInfo.id,
          settings: chainInfo.settings,
          targetAmount: challenge.targetAmount,
          targetLevel: challenge.targetLevel,
          chainChallenges: chainInfo.challenges,
          meta: chainInfo.meta?.[0] ?? null,
          challenges: [],
        });
      }

      chains.get(chainInfo.id)!.challenges.push({
        order: chainEntry.order,
        challengeId: challenge.id,
        provider,
        casinoProvider: challenge.challengeTemplate.provider.casinoProvider,
        progress: userProgress,
      });
    });
  });

  return Array.from(chains.values()).map((chain) => ({
    ...chain,
    challenges: chain.challenges.toSorted((a, b) => a.order - b.order),
  }));
}
