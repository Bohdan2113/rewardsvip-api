import { ConfigService } from '@app/common';
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import qs from 'qs';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { createGoogleCloudStorageClient } from './files.storage';

@Module({
  imports: [
    HttpModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          ...config.getAxiosOptions(),
          paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
        };
      },
    }),
  ],
  controllers: [FilesController],
  providers: [
    {
      provide: 'GOOGLE_CLOUD_BUCKET_CLIENT',
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createGoogleCloudStorageClient(config.get('GOOGLE_CLOUD_STORAGE_JSON_CREDENTIALS')),
    },

    FilesService,
  ],
  exports: [FilesService],
})
export class FilesModule {}
