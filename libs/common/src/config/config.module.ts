import { Global, Module } from '@nestjs/common';
import { ConfigModule as GlobalConfigModule } from '@nestjs/config';
import { ValidationOptions } from 'joi';
import { ConfigService } from './config.service';
import { AppEnvSchemaValidator } from './config.validator';

@Global()
@Module({
  imports: [
    GlobalConfigModule.forRoot({
      cache: true,
      envFilePath: ['.env'],
      validationSchema: AppEnvSchemaValidator,
      validationOptions: { allowUnknown: true, abortEarly: false } satisfies ValidationOptions,
    }),
  ],
  controllers: [],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
