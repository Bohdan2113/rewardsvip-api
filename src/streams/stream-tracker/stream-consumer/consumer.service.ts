import { RedisService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { Injectable, Logger } from '@nestjs/common';
import { BLOCK_MS, GROUP_NAME, READ_COUNT, STREAM_KEY } from '../config/config';
import { BatchProcessorService } from './batch-processor.service';
import { ParsedStreamMessage, RedisStreamResponse } from './type/consumer.type';
import { parseFields } from './utils/parsed-field.util';

@Injectable()
export class ConsumerService {
  private readonly logger = new Logger(`${ConsumerService.name} ${STREAM_KEY} ${GROUP_NAME}`);
  private running = true;

  constructor(
    private readonly redis: RedisService,
    private readonly processor: BatchProcessorService,
  ) {}

  public async stop() {
    this.running = false;
  }

  public async spawn(consumerId: string): Promise<void> {
    const consumer = `consumer-${consumerId}`;
    const streamRedisClient = this.redis.client.duplicate();

    const loop = async () => {
      this.logger.debug(`Stream Consumer ${consumerId} started`);

      while (this.running) {
        const response = await streamRedisClient.xreadgroup(
          'GROUP',
          GROUP_NAME,
          consumer,
          'COUNT',
          READ_COUNT,
          'BLOCK',
          BLOCK_MS,
          'STREAMS',
          STREAM_KEY,
          '>',
        );

        if (!response?.length) {
          continue;
        }

        const [_, entries] = response[0] as RedisStreamResponse;

        const messages: ParsedStreamMessage[] = entries.map(([id, keyValue]) => {
          const data = parseFields(keyValue);

          return {
            id,
            streamId: data.streamId,
            userId: data.userId,
            ts: Number(data.ts),
            event: data.event,
            provider: data.provider as ProviderEnum,
          };
        });

        await this.processor.process(STREAM_KEY, messages);
      }

      this.logger.debug(`Stream Consumer ${consumerId} stopped`);
    };

    loop().catch((err) => this.logger.error(err));
  }
}
