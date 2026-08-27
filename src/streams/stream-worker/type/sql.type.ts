import { ChallengeStatus } from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';

export type UpdateRow = {
  id: string;
  userId: string;
  storeId: string;
  watchedTime: Decimal;
  newProgress: number;
  newAmount: string;
  newStatus: ChallengeStatus;
  completedAt: string | null;
};

export type TxRow = {
  walletId: string;
  userChallengeProgressId: string;
  amount: string;
};
