import { CacheOptions } from '../types/config.interface';
import { CACHEABLE } from '../constants/cache';
import { SetMetadata } from '@nestjs/common';

/**
 * Decorator factory to make a class method cacheable.
 *
 * @param {string | ((arg: T) => string)} key
 *   Either a constant string or a function that receives the selected method argument
 *   and returns a cache key.
 *
 * @param {CacheOptions} [options={}]
 *   Fine-tune caching behavior. All options have sensible defaults:
 *   namespace = CacheNamespace.global, ttl = 120, argIndex = 0,
 *   shouldCache = () => true, skipOnError = true.
 *
 * @returns {MethodDecorator}
 *   A decorator that wraps the original method:
 *   1. Checks cache under the computed key
 *   2. On hit: calls onHit and returns cached value
 *   3. On miss: calls onMiss, invokes original method, then caches result if shouldCache passes
 *   4. On any cache error: calls onError, optionally skips cache and invokes the original method
 *
 * @example
 * class AnyService {
 *   @Cacheable(
 *     (payload: { userId: string }) => `user:${payload.userId}`,
 *     {
 *       namespace: CacheNamespace.users,
 *       ttl: 60,
 *       onHit: key => console.log(`Cache hit for ${key}`),
 *       onMiss: key => console.log(`Cache miss for ${key}`),
 *       shouldCache: user => !!user && user.isActive,
 *       skipOnError: false
 *     }
 *   )
 *   async getSomething(payload: { someId: string }) {
 *     return this.someRepo.findById(payload.someId);
 *   }
 * }
 */

export function Cacheable<T>(key: string | ((args: T) => string), options: CacheOptions = {}): MethodDecorator {
  return SetMetadata(CACHEABLE, { key, options });
}
