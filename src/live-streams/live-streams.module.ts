import { ConfigService, CryptrModule, IS_WORKER, RedisModule } from '@app/common';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import qs from 'qs';
import { FilesModule } from 'src/files/files.module';
import { LiveStreamsLeaderboardsAdminController } from 'src/live-streams/controllers/live-streams-leaderboards.admin.controller';
import { LiveStreamsLeaderboardsCreatorController } from 'src/live-streams/controllers/live-streams-leaderboards.creator.controller';
import { LiveStreamsLeaderboardsPublicController } from 'src/live-streams/controllers/live-streams-leaderboards.public.controller';
import { LiveStreamsLeaderboardsUserController } from 'src/live-streams/controllers/live-streams-leaderboards.user.controller';
import { LiveStreamsAdminController } from 'src/live-streams/controllers/live-streams.admin.controller';
import { LiveStreamsCreatorController } from 'src/live-streams/controllers/live-streams.creator.controller';
import { LiveStreamsPublicController } from 'src/live-streams/controllers/live-streams.public.controller';
import { LiveStreamsUserController } from 'src/live-streams/controllers/live-streams.user.controller';
import { QueueName } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';
import { LiveStreamsLeaderboardsProcessor } from 'src/live-streams/processors/common/leaderboards.processor';
import { ChatsKickProcessor } from 'src/live-streams/processors/kick/chats.kick.processor';
import { StreamsKickProcessor } from 'src/live-streams/processors/kick/streams.kick.processor';
import { ChatsTwitchProcessor } from 'src/live-streams/processors/twitch/chats.twitch.processor';
import { StreamsTwitchProcessor } from 'src/live-streams/processors/twitch/streams.twitch.processor';
import { LiveStreamsLeaderboardsAdminService } from 'src/live-streams/services/common/live-streams-leaderboards.admin.service';
import { LiveStreamsLeaderboardsCommonService } from 'src/live-streams/services/common/live-streams-leaderboards.common.service';
import { LiveStreamsLeaderboardsCreatorService } from 'src/live-streams/services/common/live-streams-leaderboards.creator.service';
import { LiveStreamsLeaderboardsPublicService } from 'src/live-streams/services/common/live-streams-leaderboards.public.service';
import { LiveStreamsLeaderboardsUserService } from 'src/live-streams/services/common/live-streams-leaderboards.user.service';
import { LiveStreamsAdminService } from 'src/live-streams/services/common/live-streams.admin.service';
import { LiveStreamsCreatorService } from 'src/live-streams/services/common/live-streams.creator.service';
import { LiveStreamsNotificationsService } from 'src/live-streams/services/common/live-streams.notifications.service';
import { LiveStreamsPublicService } from 'src/live-streams/services/common/live-streams.public.service';
import { LiveStreamsUserService } from 'src/live-streams/services/common/live-streams.user.service';
import { StreamEdgeService } from 'src/live-streams/services/common/stream-edge.service';
import { ApiKickService } from 'src/live-streams/services/kick/api.kick.service';
import { ChatsKickService } from 'src/live-streams/services/kick/chats.kick.service';
import { StreamsKickService } from 'src/live-streams/services/kick/streams.kick.service';
import { ApiTwitchService } from 'src/live-streams/services/twitch/api.twitch.service';
import { ChatsTwitchService } from 'src/live-streams/services/twitch/chats.twitch.service';
import { StreamsTwitchService } from 'src/live-streams/services/twitch/streams.twitch.service';
import { SupportTicketsModule } from 'src/support-tickets/support-tickets.module';
import { LiveStreamsWatchpointsProcessor } from './processors/common/watchpoints.processor';
import { LiveAnalyticsService } from './services/live-analytics.service';
import { LiveMetricsService } from './services/live-metrics.service';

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

    BullModule.registerQueue(
      {
        name: QueueName.LIVE_STREAMS_STREAMS_KICK_QUEUE,
        defaultJobOptions: {
          attempts: 3,
          backoff: { delay: 10000, type: 'exponential' },
          removeOnFail: { count: 1000, age: days(1) },
          removeOnComplete: { count: 1000, age: days(1) },
        },
      },
      {
        name: QueueName.LIVE_STREAMS_STREAMS_TWITCH_QUEUE,
        defaultJobOptions: {
          attempts: 2,
          backoff: { delay: 10000, type: 'exponential' },
          removeOnFail: { count: 1000, age: days(1) },
          removeOnComplete: { count: 1000, age: days(1) },
        },
      },
      {
        name: QueueName.LIVE_STREAMS_CHATS_KICK_QUEUE,
        defaultJobOptions: {
          attempts: 2,
          backoff: { delay: 10000, type: 'exponential' },
          removeOnFail: { count: 1000, age: days(1) },
          removeOnComplete: { count: 1000, age: days(1) },
        },
      },
      {
        name: QueueName.LIVE_STREAMS_CHATS_TWITCH_QUEUE,
        defaultJobOptions: {
          attempts: 2,
          backoff: { delay: 10000, type: 'exponential' },
          removeOnFail: { count: 1000, age: days(1) },
          removeOnComplete: { count: 1000, age: days(1) },
        },
      },
      {
        name: QueueName.LIVE_STREAMS_LEADERBOARDS_QUEUE,
        defaultJobOptions: {
          attempts: 2,
          backoff: { delay: 10000, type: 'exponential' },
          removeOnFail: { count: 1000, age: days(1) },
          removeOnComplete: { count: 1000, age: days(1) },
        },
      },
      {
        name: QueueName.LIVE_STREAMS_WATCHPOINTS_QUEUE,
        defaultJobOptions: {
          attempts: 2,
          backoff: { delay: 10000, type: 'exponential' },
          removeOnFail: { count: 1000, age: days(1) },
          removeOnComplete: { count: 1000, age: days(1) },
        },
      },
    ),

    BullBoardModule.forFeature(
      {
        name: QueueName.LIVE_STREAMS_STREAMS_KICK_QUEUE,
        adapter: BullMQAdapter,
      },
      {
        name: QueueName.LIVE_STREAMS_STREAMS_TWITCH_QUEUE,
        adapter: BullMQAdapter,
      },
      {
        name: QueueName.LIVE_STREAMS_CHATS_KICK_QUEUE,
        adapter: BullMQAdapter,
      },
      {
        name: QueueName.LIVE_STREAMS_CHATS_TWITCH_QUEUE,
        adapter: BullMQAdapter,
      },
      {
        name: QueueName.LIVE_STREAMS_LEADERBOARDS_QUEUE,
        adapter: BullMQAdapter,
      },
      {
        name: QueueName.LIVE_STREAMS_WATCHPOINTS_QUEUE,
        adapter: BullMQAdapter,
      },
    ),

    FilesModule,
    CryptrModule,
    RedisModule,
    SupportTicketsModule,
  ],
  controllers: [
    LiveStreamsUserController,
    LiveStreamsAdminController,
    LiveStreamsPublicController,
    LiveStreamsCreatorController,

    LiveStreamsLeaderboardsUserController,
    LiveStreamsLeaderboardsCreatorController,
    LiveStreamsLeaderboardsAdminController,
    LiveStreamsLeaderboardsPublicController,
  ],
  providers: [
    LiveStreamsGateway,

    ApiKickService,
    ChatsKickService,
    StreamsKickService,

    ApiTwitchService,
    ChatsTwitchService,
    StreamsTwitchService,

    LiveStreamsUserService,
    LiveStreamsAdminService,
    LiveStreamsPublicService,
    LiveStreamsCreatorService,
    LiveStreamsNotificationsService,
    StreamEdgeService,

    LiveStreamsLeaderboardsUserService,
    LiveStreamsLeaderboardsCreatorService,
    LiveStreamsLeaderboardsAdminService,
    LiveStreamsLeaderboardsCommonService,
    LiveStreamsLeaderboardsPublicService,

    LiveAnalyticsService,
    LiveMetricsService,

    // BullMQ workers run only on the worker role; the web role still produces to
    // these queues and serves the websocket gateway. (2026-06-20 worker-split.)
    ...(IS_WORKER
      ? [
          ChatsKickProcessor,
          StreamsKickProcessor,
          ChatsTwitchProcessor,
          StreamsTwitchProcessor,
          LiveStreamsWatchpointsProcessor,
          LiveStreamsLeaderboardsProcessor,
        ]
      : []),
  ],
  exports: [LiveAnalyticsService, LiveMetricsService],
})
export class LiveStreamsModule {}
