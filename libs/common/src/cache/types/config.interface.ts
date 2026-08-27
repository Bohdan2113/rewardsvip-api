import { CacheNamespace } from '../constants/namespaces';

export type TNamespace = (typeof CacheNamespace)[keyof typeof CacheNamespace];

interface ICache {
  namespace?: TNamespace;
  argIndex?: number;
  skipOnError?: boolean;
}

export interface CacheOptions extends ICache {
  ttl?: number;
  shouldCache?: <T>(result: T) => boolean;
  onHit?: (key: string) => void;
  onMiss?: (key: string) => void;
  onError?: (err: unknown) => void;
}

export interface InvalidateCacheOptions<T extends unknown[] = unknown[]> extends ICache {
  key?: string | string[] | ((...args: T) => string | string[]);
  clearBefore?: boolean;
  onInvalidate?: (namespace: string, keys: string[] | 'all') => void;
  onError?: (err: unknown) => void;
}
