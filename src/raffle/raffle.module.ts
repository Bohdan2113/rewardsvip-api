import { IS_WORKER } from '@app/common';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import { FilesModule } from 'src/files/files.module';
import { StoresModule } from 'src/stores/stores.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { WalletsModule } from 'src/wallets/wallets.module';
import { RaffleTicketsAdminController } from './controllers/raffle-tickets.admin.controller';
import { RaffleTicketsCreatorController } from './controllers/raffle-tickets.creator.controller';
import { RaffleTicketsUserController } from './controllers/raffle-tickets.user.controller';
import { RaffleAdminController } from './controllers/raffle.admin.controller';
import { RaffleCreatorController } from './controllers/raffle.creator.controller';
import { RafflePublicController } from './controllers/raffle.public.controller';
import { RaffleUserController } from './controllers/raffle.user.controller';
import { QueueName } from './raffle.enum';
import { RaffleProcessor } from './raffle.processor';
import { RaffleAdminTicketsService } from './services/raffle.admin-tickets.service';
import { RaffleAdminService } from './services/raffle.admin.service';
import { RaffleCreatorTicketsService } from './services/raffle.creator-tickets.service';
import { RaffleCreatorService } from './services/raffle.creator.service';
import { RaffleNotificationsService } from './services/raffle.notifications.service';
import { RafflePublicService } from './services/raffle.public.service';
import { RaffleSystemService } from './services/raffle.system.service';
import { RaffleUserTicketsService } from './services/raffle.user-tickets.service';
import { RaffleUserService } from './services/raffle.user.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: QueueName.RAFFLES_QUEUE,
      defaultJobOptions: {
        attempts: 5,
        backoff: { delay: 10000, type: 'exponential' },
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
      },
    }),
    BullBoardModule.forFeature({
      name: QueueName.RAFFLES_QUEUE,
      adapter: BullMQAdapter,
    }),

    FilesModule,
    StoresModule,
    TransactionsModule,
    WalletsModule,
  ],
  controllers: [
    RaffleAdminController,
    RaffleCreatorController,
    RaffleUserController,
    RafflePublicController,

    RaffleTicketsUserController,
    RaffleTicketsCreatorController,
    RaffleTicketsAdminController,
  ],
  providers: [
    // Worker-role only; web still enqueues raffle jobs. (2026-06-20 worker-split.)
    ...(IS_WORKER ? [RaffleProcessor] : []),
    RaffleSystemService,
    RaffleAdminService,
    RaffleUserService,
    RaffleCreatorService,
    RafflePublicService,
    RaffleUserTicketsService,
    RaffleCreatorTicketsService,
    RaffleAdminTicketsService,
    RaffleNotificationsService,
  ],
  exports: [],
})
export class RaffleModule {}
