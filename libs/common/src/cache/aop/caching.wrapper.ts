import { Injectable } from '@nestjs/common';
import { cacheKeyGenerator, pendingPromises } from '../utils/utils';
import { CacheNamespace } from '../constants/namespaces';
import { CacheManager } from '../manager/cache.manager';
import { CacheOptions } from '../types/config.interface';

@Injectable()
export class CachingWrapper {
  constructor(private readonly cacheManager: CacheManager) {}

  public applyCacheable(wrapper: Function, key: string | ((args: unknown) => string), options: CacheOptions = {}) {
    return async (...args: any[]) => {
      const {
        namespace = CacheNamespace.global,
        ttl = 120,
        argIndex = 0,
        shouldCache = () => true,
        onHit,
        onMiss,
        onError,
        skipOnError = true,
      } = options;

      const store = this.cacheManager.getStore(namespace);

      if (!store) {
        console.warn(`[Cacheable] namespace “${namespace}” not initialized.`);
        return wrapper(...args);
      }

      const payload = args[argIndex];
      const baseKey = typeof key === 'string' ? key : key(payload);
      const cacheKey = cacheKeyGenerator(baseKey, payload, namespace);

      if (pendingPromises.has(cacheKey)) {
        return pendingPromises.get(cacheKey)!;
      }

      try {
        const cached = await store.get(cacheKey);
        if (cached !== undefined) {
          onHit?.(cacheKey);
          return cached;
        }
        onMiss?.(cacheKey);

        const promise = (async () => {
          const result = await wrapper(...args);

          if (shouldCache(result)) {
            await store.set(cacheKey, result, +ttl * 1000);
          }

          pendingPromises.delete(cacheKey);
          return result;
        })();

        pendingPromises.set(cacheKey, promise);
        return promise;
      } catch (err) {
        onError?.(err);
        pendingPromises.delete(cacheKey);

        if (skipOnError) {
          return wrapper(...args);
        }

        throw err;
      }
    };
  }
}
