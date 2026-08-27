import { Module } from '@nestjs/common';
import { ExpireListenerService } from './stream-listener/expire-listener.service';
import { RedisModule } from '@app/common';
import { ConsumerModule } from './stream-consumer/consumer.module';
import { StreamProducer } from './stream-producer/stream.producer';

@Module({
  imports: [RedisModule, ConsumerModule],
  providers: [ExpireListenerService, StreamProducer],
  exports: [StreamProducer],
})
export class IntegrationsStreamTrackerModule {}
