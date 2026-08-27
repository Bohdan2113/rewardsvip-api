import { ProviderEnum } from '@app/common/prisma/.generated/client';

export type ProducerPushMessage = {
  streamId: string;
  userId: string;
  timestamp: number;
  event: string;
  provider: ProviderEnum;
};
