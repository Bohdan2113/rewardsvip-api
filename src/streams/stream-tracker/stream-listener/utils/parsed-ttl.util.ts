import { ParsedKey } from '../type/listener.type';

export function parseTTLKey(ttlKey: string): ParsedKey | null {
  if (!ttlKey.endsWith(':ttl')) {
    return null;
  }

  const parts = ttlKey.split(':');

  if (parts.length < 5 || parts[0] !== 'stream' || parts[2] !== 'view') {
    return null;
  }

  const streamId = parts[1];
  const viewId = parts[3];
  const baseKey = parts.slice(0, -1).join(':');

  return { streamId, viewId, baseKey };
}
