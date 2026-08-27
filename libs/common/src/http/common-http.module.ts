import { HttpModule } from '@nestjs/axios';
import { Global, Module } from '@nestjs/common';
import qs from 'qs';
import { ConfigService } from '../config/config.service';

@Global()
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
  exports: [HttpModule],
})
export class CommonHttpModule {}
