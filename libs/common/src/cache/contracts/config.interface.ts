import { ModuleMetadata, Type } from '@nestjs/common';
import Keyv from 'keyv';

export interface ModuleConfigOptions {
  store: {
    [key: string]: Keyv;
  };
}

export interface ModuleOptionFactory {
  createModuleConfigOptions(): Promise<ModuleConfigOptions> | ModuleConfigOptions;
}

export interface ModuleConfigAsyncInterface extends Pick<ModuleMetadata, 'imports'> {
  isGlobal?: boolean;
  inject?: any[];
  useExisting?: Type<ModuleOptionFactory>;
  useClass?: Type<ModuleOptionFactory>;
  useFactory?: (...args: any[]) => Promise<ModuleConfigOptions> | ModuleConfigOptions;
}
