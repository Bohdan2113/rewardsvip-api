import { ProviderEnum } from '@app/common/prisma/.generated/client';

export const REDIS_STREAM_KEY = 'stream';
export const DUPLICATE_MESSAGE_TTL = 300;
export const WEBHOOK_EVENT_TTL = 60 * 60 * 24 * 30;

export const REDIS_KEYS = {
  streamSubscription: (streamId: string) => `${REDIS_STREAM_KEY}:${streamId}:subscriptions`,
  streamView: (streamId: string, userId: string) => `${REDIS_STREAM_KEY}:${streamId}:view:${userId}`,
  streamViewSnapshot: (streamId: string, userId: string) => `${REDIS_STREAM_KEY}:${streamId}:view:${userId}:snapshot`,
  streamViewSnapshotFromOriginal: (originalKey: string) => `${originalKey}:snapshot`,
  streamViewKeySet: (streamId: string) => `${REDIS_STREAM_KEY}:${streamId}:hash-set`,
  streamViewKeySetSnapshot: (streamId: string) => `${REDIS_STREAM_KEY}:${streamId}:hash-set:snapshot`,
  streamViewHashKeySetSnapshot: (streamId: string) => `${REDIS_STREAM_KEY}:${streamId}:hash-set:hash-snapshot`,
  streamViewTtlKey: (streamId: string, userId: string) => `${REDIS_STREAM_KEY}:${streamId}:view:${userId}:ttl`,
  streamExpiredViewKey: (baseKey: string) => `${baseKey}:exp`,
  streamFloodKey: (streamId: string, userId: string) => `${REDIS_STREAM_KEY}:${streamId}:flood:${userId}`,
  streamEndFlagKey: (streamId: string) => `${REDIS_STREAM_KEY}:${streamId}:end-flag`,
  streamDuplicateMessageKey: (streamId: string, messageId: string) =>
    `${REDIS_STREAM_KEY}:${streamId}:duplicate-guard:${messageId}`,
  kickWebhookEventKey: (eventId: string) => `kick:webhook:event:${eventId}`,
  twitchWebhookEventKey: (eventId: string) => `twitch:webhook:event:${eventId}`,
  runningStreamSetKey: (provider: ProviderEnum) => `running-streams:${provider}`,
  workerBufferHashKey: (baseKey: string, provider: ProviderEnum) => `${baseKey}:${provider}`,
  workerBufferPending: () => 'worker-buffer:pending',
  workerBufferLocked: () => 'worker-buffer:locked',
};
