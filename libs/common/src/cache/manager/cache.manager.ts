import { Injectable, Inject } from '@nestjs/common';
import { ModuleConfigOptions } from '../contracts/config.interface';
import { MODULE_CACHE_CONFIG_PROVIDE } from '../constants/cache';
import Keyv from 'keyv';

@Injectable()
export class CacheManager {
  private readonly keyvInstance: { [key: string]: Keyv } = {};

  constructor(@Inject(MODULE_CACHE_CONFIG_PROVIDE) private readonly config: ModuleConfigOptions) {
    this.keyvInstance = this.config.store;
  }

  public getStore(namespace: string): Keyv | null {
    const store = this.keyvInstance[namespace];

    if (!store) {
      return null;
    }

    return store;
  }
}
