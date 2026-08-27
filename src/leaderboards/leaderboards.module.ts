import { IS_WORKER } from '@app/common';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import { SupportTicketsModule } from 'src/support-tickets/support-tickets.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { LeaderboardsAdminController } from './controllers/leaderboards.admin.controller';
import { LeaderboardsCreatorController } from './controllers/leaderboards.creator.controller';
import { LeaderboardsPublicController } from './controllers/leaderboards.public.controller';
import { LeaderboardsUserController } from './controllers/leaderboards.user.controller';
import { QueueName } from './leaderboards.enum';
import { LeaderboardsProcessor } from './leaderboards.processor';
import { LeaderboardsAdminService } from './services/leaderboards.admin.service';
import { LeaderboardsCommonService } from './services/leaderboards.common.service';
import { LeaderboardsCreatorService } from './services/leaderboards.creator.service';
import { LeaderboardsNotificationsService } from './services/leaderboards.notifications.service';
import { LeaderboardsPublicService } from './services/leaderboards.public.service';
import { LeaderboardsUserService } from './services/leaderboards.user.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: QueueName.LEADERBOARDS_QUEUE,
      defaultJobOptions: {
        attempts: 5,
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
        backoff: { delay: 1000, type: 'exponential' },
      },
    }),
    BullBoardModule.forFeature({
      name: QueueName.LEADERBOARDS_QUEUE,
      adapter: BullMQAdapter,
    }),

    TransactionsModule,
    SupportTicketsModule,
  ],
  controllers: [
    LeaderboardsPublicController,
    LeaderboardsUserController,
    LeaderboardsCreatorController,
    LeaderboardsAdminController,
  ],
  providers: [
    // Worker-role only; web still enqueues leaderboard jobs. (2026-06-20 worker-split.)
    ...(IS_WORKER ? [LeaderboardsProcessor] : []),
    LeaderboardsCommonService,
    LeaderboardsPublicService,
    LeaderboardsUserService,
    LeaderboardsCreatorService,
    LeaderboardsAdminService,
    LeaderboardsNotificationsService,
  ],
  exports: [
    LeaderboardsCommonService,
    LeaderboardsPublicService,
    LeaderboardsUserService,
    LeaderboardsCreatorService,
    LeaderboardsAdminService,
  ],
})
export class LeaderboardsModule {}
