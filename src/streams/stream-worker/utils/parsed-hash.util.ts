import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { REDIS_KEYS } from '../../constants/redis.constants';
import { ParsedWorkerStreamKey, SnapshotParsedKey } from '../type/worker.type';

export function parseStreamSnapshotKey(key: string): SnapshotParsedKey | null {
  const pattern = /^stream:(\d+):view:(\d+):snapshot$/;
  const match = RegExp(pattern).exec(key);

  if (!match) {
    return null;
  }

  const [_, streamId, userId] = match;
  const originalKey = REDIS_KEYS.streamView(streamId, userId);
  const expiredKey = REDIS_KEYS.streamExpiredViewKey(originalKey);

  return { streamId, userId, originalKey, expiredKey };
}

export function parseStreamKey(key: string): ParsedWorkerStreamKey | null {
  const parts = key.split(':');

  if (parts.length < 2) {
    return null;
  }

  const streamId = parts[0];
  const provider = parts[1] as ProviderEnum;

  return { streamId, provider, originalKey: key };
}

export function parseExpiredKey(expiredKey: string) {
  if (!expiredKey.endsWith(':exp')) {
    return null;
  }

  const parts = expiredKey.split(':');

  if (parts.length < 5 || parts[0] !== 'stream' || parts[2] !== 'view') {
    return null;
  }

  const streamId = parts[1];
  const userId = parts[3];
  const baseKey = parts.slice(0, -1).join(':');

  return { streamId, userId, baseKey };
}
