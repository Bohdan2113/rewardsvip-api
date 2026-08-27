import { Module } from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigService } from '../config/config.service';
import { REDIS_CLIENT } from './const/redis.const';
import { RateLimiterService } from './limiter/api.limiter';
import { RedisService } from './redis.service';

@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (config: ConfigService) => new Redis(config.get('REDIS_URL')),
      inject: [ConfigService],
    },
    RedisService,
    RateLimiterService,
  ],
  exports: [RedisService, RateLimiterService],
})
export class RedisModule {}
