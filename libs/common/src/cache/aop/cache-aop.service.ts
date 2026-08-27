import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { CACHEABLE, INVALIDATE_CACHE } from '../constants/cache';
import { InvalidateWrapper } from './invalidate.wrapper';
import { CachingWrapper } from './caching.wrapper';

@Injectable()
export class CacheAopService implements OnModuleInit {
  constructor(
    private readonly discovery: DiscoveryService,
    private readonly scanner: MetadataScanner,
    private readonly invalidateWrapper: InvalidateWrapper,
    private readonly cachingWrapper: CachingWrapper,
  ) {}

  private readonly logger = new Logger(CacheAopService.name);

  onModuleInit() {
    const providers = this.discovery.getProviders();
    const controllers = this.discovery.getControllers();
    const wrappers = [...providers, ...controllers];
    console.time('scanned-time');
    for (const { instance } of wrappers) {
      if (!instance || typeof instance !== 'object') {
        continue;
      }

      const prototype = Object.getPrototypeOf(instance);
      const methodNames = this.scanner.getAllMethodNames(prototype);

      for (const methodName of methodNames) {
        this.wrapIfNeeded(instance, prototype, methodName);
      }
    }
    this.logger.debug(`Cache scanner meta wrapped [ Scanned ${wrappers.length} methods ]`);
    console.timeEnd('scanned-time');
  }

  private wrapIfNeeded(instance: any, prototype: any, method: string) {
    const original = prototype[method];

    const cacheMeta = Reflect.getMetadata(CACHEABLE, original);
    const invMeta = Reflect.getMetadata(INVALIDATE_CACHE, original);

    if (!cacheMeta && !invMeta) {
      return;
    }

    let wrapper = original.bind(instance);

    // @Cacheable
    if (cacheMeta) {
      const { key, options } = cacheMeta;
      wrapper = this.cachingWrapper.applyCacheable(wrapper, key, options);
    }

    // @InvalidateCache
    if (invMeta) {
      wrapper = this.invalidateWrapper.applyInvalidate(wrapper, invMeta);
    }

    instance[method] = wrapper;
  }
}
