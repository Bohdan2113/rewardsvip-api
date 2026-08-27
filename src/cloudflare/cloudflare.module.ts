import { ConfigService } from '@app/common/config/config.service';
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import Cloudflare from 'cloudflare';
import qs from 'qs';
import { CloudflareService } from 'src/cloudflare/cloudflare.service';

@Module({
  imports: [
    HttpModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          ...config.getAxiosOptions(),
          paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),

          headers: { Authorization: `Bearer ${config.get('CLOUDFLARE_API_TOKEN')}` },
          baseURL: `https://api.cloudflare.com/client/v4/zones/${config.get('CLOUDFLARE_ZONE_ID')}`,
        };
      },
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: 'CLOUDFLARE_CLIENT',
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<Cloudflare> => {
        const axiosOptions = config.getAxiosOptions();

        return new Cloudflare({
          httpAgent: axiosOptions.httpsAgent,
          apiToken: config.get('CLOUDFLARE_API_TOKEN'),
        });
      },
    },

    CloudflareService,
  ],
  exports: [CloudflareService],
})
export class CloudflareModule {}
