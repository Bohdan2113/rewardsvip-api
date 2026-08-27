import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import qs from 'qs';
import { FilesModule } from 'src/files/files.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { ConfigService, CryptrModule, IS_WORKER } from '../../libs/common/src';
import { ChallengesModule } from '../challenges/challenges.module';
import { LeaderboardsModule } from '../leaderboards/leaderboards.module';
import { QueueName } from './casinos.enum';
import { CasinosProcessor } from './casinos.processor';
import { CasinosConnectionAdminController } from './controllers/connections.admin.controller';
import { CasinosConnectionsCreatorController } from './controllers/connections.creator.controller';
import { CasinosConnectionsUserController } from './controllers/connections.user.controller';
import { CasinosProvidersAdminController } from './controllers/providers.admin.controller';
import { CasinosProvidersCreatorController } from './controllers/providers.creator.controller';
import { CasinosProvidersPublicController } from './controllers/providers.public.controller';
import { CasinosReferralsCreatorController } from './controllers/referrals.creator.controller';
import { CasinosReferralsUserController } from './controllers/referrals.user.controller';
import { CasinosWagersAdminController } from './controllers/wagers.admin.controller';
import { CasinosWagersCreatorController } from './controllers/wagers.creator.controller';
import { CasinosConnectionsAdminService } from './services/common/connections.admin.service';
import { CasinosConnectionsCreatorService } from './services/common/connections.creator.service';
import { CasinosConnectionsUserService } from './services/common/connections.user.service';
import { CasinosNotificationsService } from './services/common/notifications.common.service';
import { CasinosReferralsCreatorService } from './services/common/referrals.creator.service';
import { CasinosReferralsUserService } from './services/common/referrals.user.service';
import { CasinosWagersAdminService } from './services/common/wagers.admin.service';
import { CasinosWagersCommonService } from './services/common/wagers.common.service';
import { CasinosWagersCreatorService } from './services/common/wagers.creator.service';
import { CasinoConnectExecuteService } from './services/connect.execute.service';
import { CasinoProvidersAdminService } from './services/custom/casino.admin.service';
import { CasinoProviderCreatorService } from './services/custom/casino.creator.service';
import { CasinoProviderPublicService } from './services/custom/casino.public.service';
import { BetBoltCommonService } from './services/providers/betbolt.common.service';
import { ChipsCommonService } from './services/providers/chips.common.service';
import { CSBattleCommonService } from './services/providers/csbattle.common.service';
import { CsgoBigCommonService } from './services/providers/csgobig.common.service';
import { CsgoEmpireCommonService } from './services/providers/csgoempire.common.service';
import { CsgoGemCommonService } from './services/providers/csgogem.common.service';
import { CsgoldCommonService } from './services/providers/csgold.common.service';
import { CSGOWinCommonService } from './services/providers/csgowin.common.service';
import { DuelGpCommonService } from './services/providers/duelgp.common.service';
import { GamdomCommonService } from './services/providers/gamdom.common.service';
import { LootboxCommonService } from './services/providers/lootbox.common.service';
import { LuxdropCommonService } from './services/providers/luxdrop.common.service';
import { PackdrawCommonService } from './services/providers/packdraw.common.service';
import { PackrushCommonService } from './services/providers/packrush.common.service';
import { RainCommonService } from './services/providers/rain.common.service';
import { RazedCommonService } from './services/providers/razed.common.service';
import { RoobetCommonService } from './services/providers/roobet.common.service';
import { ShuffleCommonService } from './services/providers/shuffle.common.service';
import { StakeCommonService } from './services/providers/stake.common.service';
import { UpgraderCommonService } from './services/providers/upgrader.common.service';
import { CasinosProviderProposalsAdminController } from './controllers/provider-proposals.admin.controller';

@Module({
  imports: [
    FilesModule,
    CryptrModule,
    HttpModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          ...config.getAxiosOptions(),
          paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
        };
      },
    }),
    BullModule.registerQueue({
      name: QueueName.CASINOS_QUEUE,
      defaultJobOptions: {
        attempts: 5,
        backoff: { delay: 10000, type: 'exponential' },
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
      },
    }),
    BullBoardModule.forFeature({
      name: QueueName.CASINOS_QUEUE,
      adapter: BullMQAdapter,
    }),

    ChallengesModule,
    LeaderboardsModule,
    TransactionsModule,
  ],
  controllers: [
    CasinosWagersCreatorController,
    CasinosWagersAdminController,

    CasinosReferralsUserController,
    CasinosReferralsCreatorController,

    CasinosConnectionsUserController,
    CasinosConnectionsCreatorController,
    CasinosConnectionAdminController,

    CasinosProvidersCreatorController,
    CasinosProvidersPublicController,
    CasinosProvidersAdminController,

    CasinosProviderProposalsAdminController,
  ],
  providers: [
    // Worker-role only; web still enqueues casino-sync jobs. (2026-06-20 worker-split.)
    ...(IS_WORKER ? [CasinosProcessor] : []),
    CasinosWagersCommonService,
    CasinosWagersCreatorService,
    CasinosWagersAdminService,
    CasinosReferralsUserService,
    CasinoConnectExecuteService,
    CasinosReferralsCreatorService,
    CasinosConnectionsCreatorService,
    CasinosConnectionsUserService,
    CasinosConnectionsAdminService,

    ChipsCommonService,
    BetBoltCommonService,
    CsgoBigCommonService,
    CsgoEmpireCommonService,
    CsgoGemCommonService,
    CsgoldCommonService,
    CSBattleCommonService,
    CSGOWinCommonService,
    DuelGpCommonService,
    GamdomCommonService,
    LootboxCommonService,
    LuxdropCommonService,
    PackdrawCommonService,
    PackrushCommonService,
    RainCommonService,
    RazedCommonService,
    RoobetCommonService,
    ShuffleCommonService,
    StakeCommonService,
    UpgraderCommonService,

    CasinoProviderCreatorService,
    CasinoProviderPublicService,
    CasinoProvidersAdminService,

    CasinosNotificationsService,
  ],
  exports: [CasinosWagersCommonService],
})
export class CasinosModule {}
