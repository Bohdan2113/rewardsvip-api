import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';

export type ResetResult = {
  totalBalance: Decimal;
  totalCount: number;
};

export type WorkerJobDataPayload = {
  storeId: string;
  walletSettingId: string;
};
