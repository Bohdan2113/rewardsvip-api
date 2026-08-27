import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './const/redis.const';
import { AddSubscriptionIfStreamExist } from './type/redis.type';

@Injectable()
export class RedisService {
  private readonly clientForWorker: Redis;
  constructor(@Inject(REDIS_CLIENT) private readonly redisClient: Redis) {
    this.clientForWorker = this.redisClient.duplicate();
  }

  get client() {
    return this.redisClient;
  }

  get workerClient() {
    return this.clientForWorker;
  }

  public async addSubscriptionToActiveStreamIfExist(payload: AddSubscriptionIfStreamExist) {}
}
