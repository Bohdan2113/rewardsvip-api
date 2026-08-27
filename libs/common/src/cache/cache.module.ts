import { DynamicModule, Module, Provider, Type } from '@nestjs/common';
import { ModuleConfigAsyncInterface, ModuleConfigOptions, ModuleOptionFactory } from './contracts/config.interface';
import { CacheService } from './cache.service';
import { CacheManager } from './manager/cache.manager';
import { MODULE_CACHE_CONFIG_PROVIDE } from './constants/cache';
import { DiscoveryModule } from '@nestjs/core';
import { CacheAopService } from './aop/cache-aop.service';
import { CachingWrapper } from './aop/caching.wrapper';
import { InvalidateWrapper } from './aop/invalidate.wrapper';

@Module({
  imports: [DiscoveryModule],
  providers: [CacheAopService, CachingWrapper, InvalidateWrapper],
})
export class RedisCacheModule {
  static registerAsync(options: ModuleConfigAsyncInterface): DynamicModule {
    const configProviders = this.createConfigProviders(options);

    const cacheManagerProvider: Provider = {
      provide: CacheManager,
      useFactory: (cfg: ModuleConfigOptions) => new CacheManager(cfg),
      inject: [MODULE_CACHE_CONFIG_PROVIDE],
    };

    return {
      module: RedisCacheModule,
      global: options.isGlobal ?? false,
      imports: options.imports || [],
      providers: [...configProviders, cacheManagerProvider, CacheService],
      exports: [CacheManager, CacheService],
    };
  }

  private static createConfigProviders(options: ModuleConfigAsyncInterface): Provider[] {
    if (options.useFactory) {
      return [
        {
          provide: MODULE_CACHE_CONFIG_PROVIDE,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
      ];
    }

    const injectToken: Type<ModuleOptionFactory> = options.useExisting || options.useClass!;

    const factoryProvider: Provider = {
      provide: MODULE_CACHE_CONFIG_PROVIDE,
      useFactory: async (factory: ModuleOptionFactory) => await factory.createModuleConfigOptions(),
      inject: [injectToken],
    };

    if (options.useClass) {
      const classProvider: Provider = {
        provide: options.useClass,
        useClass: options.useClass,
      };
      return [classProvider, factoryProvider];
    }

    return [factoryProvider];
  }
}
