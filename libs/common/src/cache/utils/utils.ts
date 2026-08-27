import { str as crc32Str } from 'crc-32';

export function cacheKeyGenerator<T>(key: string, condition: T, namespace: string = ''): string {
  const conditionString = JSON.stringify(condition);
  const _ns = namespace ? namespace + ':' : '';
  const crc32Hash = (crc32Str(`${_ns}${key}:${conditionString}`) >>> 0).toString(16);
  return `${key}_${crc32Hash}`;
}

export const pendingPromises = new Map<string, Promise<unknown>>();
