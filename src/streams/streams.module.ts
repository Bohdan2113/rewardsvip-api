import { Module } from '@nestjs/common';
import { IntegrationProviderModule } from './providers/providers.module';
import { IntegrationStreamWorkerModule } from './stream-worker/stream.module';
import { StreamSubscriptionService } from './services/stream.subscription.service';
import { RedisModule } from '@app/common';
import { StreamRedisService } from './redis/stream-redis.service';

@Module({
  imports: [IntegrationProviderModule, IntegrationStreamWorkerModule, RedisModule],
  controllers: [],
  providers: [StreamSubscriptionService, StreamRedisService],
  exports: [StreamSubscriptionService],
})
export class StreamsModule {}
