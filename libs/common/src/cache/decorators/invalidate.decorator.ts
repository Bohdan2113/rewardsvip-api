import { SetMetadata } from '@nestjs/common';
import { InvalidateCacheOptions } from '../types/config.interface';
import { INVALIDATE_CACHE } from '../constants/cache';

/**
 * Decorator to invalidate cache entries.
 *
 * @param options
 *   Fine-tune invalidation:
 *   - namespace: The cache namespace to operate on.
 *   - key: specific key(s) or a function to derive them
 *   - clearBefore: invalidate before vs. after method
 *   - onInvalidate/onError hooks
 *   - skipOnError behavior
 *
 * @example
 * class ProductService {
 *   // Clear all product cache *after* this method completes
 *   @InvalidateCache()
 *   async createProduct(dto: CreateDto) {
 *     return this.repo.insert(dto);
 *   }
 *
 *   // Remove only the updated product’s cache *before* method runs
 *   @InvalidateCache({
 *     namespace: CacheNamespace.integration,
 *     key: (dto: UpdateDto) => `product:${dto.id}`,
 *     clearBefore: true,
 *     onInvalidate: (ns, keys) =>
 *       console.log(`Invalidated ${ns}:`, keys),
 *   })
 *   async updateProduct(dto: UpdateDto) {
 *     return this.repo.update(dto);
 *   }
 * }
 */
export function InvalidateCache<T extends unknown[] = unknown[]>(
  options: InvalidateCacheOptions<T> = {},
): MethodDecorator {
  return SetMetadata(INVALIDATE_CACHE, options);
}
