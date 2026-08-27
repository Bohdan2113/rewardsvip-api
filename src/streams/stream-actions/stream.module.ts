import { RedisModule } from '@app/common';
import { Module } from '@nestjs/common';
import { StreamRedisService } from '../redis/stream-redis.service';
import { IntegrationsStreamTrackerModule } from '../stream-tracker/stream.module';
import { StreamNotificationsService } from './stream.notifications.service';
import { StreamService } from './stream.service';

@Module({
  imports: [RedisModule, IntegrationsStreamTrackerModule],
  providers: [StreamRedisService, StreamService, StreamNotificationsService],
  exports: [StreamService],
})
export class StreamActionsModule {}
