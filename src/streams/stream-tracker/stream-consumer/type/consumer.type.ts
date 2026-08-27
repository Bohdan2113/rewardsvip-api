import { ProviderEnum } from '@app/common/prisma/.generated/client';

export interface ParsedStreamMessage {
  id: string;
  streamId: string;
  userId: string;
  ts: number;
  event: string;
  provider: ProviderEnum;
}

export type RedisStreamResponse = [string, [string, string[]][]];
