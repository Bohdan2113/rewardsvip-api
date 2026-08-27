import { Injectable } from '@nestjs/common';
import { CacheNamespace } from '../constants/namespaces';
import { CacheManager } from '../manager/cache.manager';
import { InvalidateCacheOptions } from '../types/config.interface';
import { cacheKeyGenerator } from '../utils/utils';

@Injectable()
export class InvalidateWrapper {
  constructor(private readonly cacheManager: CacheManager) {}

  public applyInvalidate(wrapper: Function, options: InvalidateCacheOptions) {
    return async (...args: any[]) => {
      const {
        namespace = CacheNamespace.global,
        key,
        argIndex = 0,
        clearBefore = false,
        onInvalidate,
        onError,
        skipOnError = true,
      } = options;

      const store = this.cacheManager.getStore(namespace);

      const doInvalidate = async () => {
        if (!store) {
          console.warn(`[InvalidateCache] namespace “${namespace}” not found, skipping invalidation.`);
          return;
        }

        let keysToDelete: string[] | 'all' = 'all';

        if (key !== undefined) {
          const resolved = typeof key === 'function' ? key(...args) : key;
          keysToDelete = Array.isArray(resolved) ? resolved : [resolved];
        }

        try {
          if (keysToDelete === 'all') {
            await store.clear();
          } else {
            const payload = args[argIndex ?? 0];
            await Promise.all(keysToDelete.map((k) => store.delete(cacheKeyGenerator(k, payload, namespace))));
          }
          onInvalidate?.(namespace, keysToDelete);
        } catch (err) {
          onError?.(err);
          if (!skipOnError) {
            throw err;
          }
        }
      };

      if (clearBefore) {
        await doInvalidate();
        return wrapper(...args);
      }

      const result = await wrapper(...args);
      await doInvalidate();
      return result;
    };
  }
}
