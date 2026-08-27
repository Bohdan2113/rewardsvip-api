import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis.service';
import { IRateLimiterRedisOptions, RateLimiterRedis, RateLimiterRes } from 'rate-limiter-flexible';

@Injectable()
export class RateLimiterService {
  private readonly clientLimiter: RateLimiterRedis;
  private readonly serverLimiter: RateLimiterRedis;

  constructor(private readonly redisService: RedisService) {
    const redisClient = this.redisService.client.duplicate();

    const clientOpts: IRateLimiterRedisOptions = {
      storeClient: redisClient,
      keyPrefix: 'rlf-client',
      points: 50,
      duration: 1,
      execEvenly: false,
    };

    const serverOpts: IRateLimiterRedisOptions = {
      storeClient: redisClient,
      keyPrefix: 'rlf-server',
      points: 50,
      duration: 1,
      execEvenly: false,
      blockDuration: 0,
    };

    this.clientLimiter = new RateLimiterRedis(clientOpts);
    this.serverLimiter = new RateLimiterRedis(serverOpts);
  }

  private async consumeWithWait(limiter: RateLimiterRedis, key = 'global'): Promise<RateLimiterRes> {
    while (true) {
      try {
        return await limiter.consume(key);
      } catch (err: unknown) {
        const rlRes = err as RateLimiterRes;
        await new Promise((r) => setTimeout(r, rlRes.msBeforeNext));
      }
    }
  }

  async consumeClient(key = 'global'): Promise<RateLimiterRes> {
    return this.consumeWithWait(this.clientLimiter, key);
  }

  async consumeServer(key = 'global'): Promise<RateLimiterRes> {
    return this.consumeWithWait(this.serverLimiter, key);
  }

  async blockServer(retryAfterSec: number, key = 'global'): Promise<void> {
    await this.serverLimiter.block(key, retryAfterSec);
  }

  async blockClient(retryAfterSec: number, key = 'global'): Promise<void> {
    await this.clientLimiter.block(key, retryAfterSec);
  }
}
