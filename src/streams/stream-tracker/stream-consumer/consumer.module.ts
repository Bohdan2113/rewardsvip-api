import { ConfigService, IS_WEB, RedisModule, RedisService } from '@app/common';
import { Logger, Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { GROUP_NAME, STREAM_KEY } from '../config/config';
import { BatchProcessorService } from './batch-processor.service';
import { ConsumerService } from './consumer.service';

@Module({
  imports: [RedisModule],
  providers: [BatchProcessorService, ConsumerService],
})
export class ConsumerModule implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ConsumerModule.name);
  private readonly consumerTasks: Promise<void>[] = [];

  constructor(
    private readonly config: ConfigService,
    private readonly redis: RedisService,
    private readonly consumer: ConsumerService,
  ) {}

  public async onModuleInit() {
    if (IS_WEB) return; // Redis-stream consumers (xreadgroup loops) run on the worker only

    try {
      await this.redis.client.xgroup('CREATE', STREAM_KEY, GROUP_NAME, '0', 'MKSTREAM');
    } catch {
      this.logger.warn(`Group already exists on ${STREAM_KEY}`);
    }

    const consumerCount = +this.config.get('CONSUMER_COUNT');

    for (let idx = 0; idx < consumerCount; idx++) {
      this.consumerTasks.push(this.consumer.spawn(`consumer-${idx}`));
    }
  }

  public async onModuleDestroy() {
    if (IS_WEB) return; // consumers were never started on web

    await this.consumer.stop();
    await Promise.allSettled(this.consumerTasks);

    this.logger.log('All consumers stopped');
  }
}
