import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ChallengesModule } from 'src/challenges/challenges.module';
import { WalletsModule } from 'src/wallets/wallets.module';
import { RedisModule } from '../../libs/common/src';
import { CreatorsPublicController } from './controllers/creators.public.controller';
import { CreatorsUserController } from './controllers/creators.user.controller';
import { QueueName } from './creators.enum';
import { CreatorsAdminService } from './services/creators.admin.service';

import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { days } from '@nestjs/throttler';
import { CloudflareModule } from 'src/cloudflare/cloudflare.module';
import { CreatorsFauxService } from 'src/creators/services/creators.faux.service';
import { StreamsModule } from 'src/streams/streams.module';
import { CreatorsAdminController } from './controllers/creators.admin.controller';
import { CreatorsPublicService } from './services/creators.public.service';
import { CreatorsUserService } from './services/creators.user.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: QueueName.CREATORS_QUEUE,
      defaultJobOptions: {
        attempts: 5,
        backoff: { delay: 10000, type: 'exponential' },
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
      },
    }),
    BullBoardModule.forFeature({
      name: QueueName.CREATORS_QUEUE,
      adapter: BullMQAdapter,
    }),

    RedisModule,
    ChallengesModule,
    WalletsModule,
    StreamsModule,
    CloudflareModule,
  ],
  controllers: [CreatorsAdminController, CreatorsUserController, CreatorsPublicController],
  providers: [CreatorsAdminService, CreatorsUserService, CreatorsPublicService, CreatorsFauxService],
  exports: [CreatorsAdminService, CreatorsUserService, CreatorsPublicService, CreatorsFauxService],
})
export class CreatorsModule {}
