import { AppEnvSchema } from '@app/common/config';

declare global {
  namespace NodeJS {
    interface ProcessEnv extends AppEnvSchema {}
  }
}

export {};
