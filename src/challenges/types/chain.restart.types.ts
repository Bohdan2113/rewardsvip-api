import { ChallengeStatus } from '@app/common/prisma/.generated/client';

export type IRestartChainPayload = {
  chainId: string;
  userId: string;
  firstChainChallengeId: string;
  testedChallengeId: string;
};

export type IRestartChallengesPayload = {
  userId: string;
  status: ChallengeStatus;
  storeChallengeId: string;
  walletId: string;
};
