import { RedisModule } from '@app/common';
import { Module } from '@nestjs/common';
import { AchievementsModule } from 'src/achievements/achievements.module';
import { ChallengesProgressHistoryAdminController } from 'src/challenges/controllers/challenge-progress-history/challenges.creator.history.admin.controller';
import { ChallengesReviewAdminController } from 'src/challenges/controllers/challenges.admin-review.controller';
import { ChallengesProgressHistoryAdminService } from 'src/challenges/services/challenges-admin-history.service';
import { ChallengesAdminReviewService } from 'src/challenges/services/challenges-creator-review.admin.service';
import { FilesModule } from 'src/files/files.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { StreamApiIntegrationModule } from '../streams/api-provider/api.module';
import { SupportTicketsModule } from '../support-tickets/support-tickets.module';
import { ChallengesProgressHistoryCreatorController } from './controllers/challenge-progress-history/challenges.creator.history.creator.controller';
import { ChallengeAdminSettingsController } from './controllers/challenge-settings/challenge.settings.admin.controller';
import { ChallengeCreatorSettingsController } from './controllers/challenge-settings/challenge.settings.creator.controller';
import { ChallengeTemplateAdminController } from './controllers/challenge-template/challenge-template-admin.controller';
import { ChallengeTemplateCreatorController } from './controllers/challenge-template/challenge-template-creator.controller';
import { ChainAdminController } from './controllers/challenges-chain/challenge.chain.admin.controller';
import { ChainCreatorController } from './controllers/challenges-chain/challenge.chain.creator.controller';
import { ChainUserController } from './controllers/challenges-chain/challenges.chain.user.controller';
import { ChainAdminSettingsController } from './controllers/challenges-chain/settings/challenge.chain.settings.admin.controller';
import { ChainCreatorSettingsController } from './controllers/challenges-chain/settings/challenge.chain.settings.creator.controller';
import { ChallengeProviderCreatorController } from './controllers/challenges-providers/challenge-provider-creator.controller';
import { ChallengesAdminController } from './controllers/challenges.admin.controller';
import { ChallengesReviewCreatorController } from './controllers/challenges.creator-review.controller';
import { ChallengesCreatorController } from './controllers/challenges.creator.controller';
import { ChallengesPublicController } from './controllers/challenges.public.controller';
import { ChallengesUserController } from './controllers/challenges.user.controller';
import { UpdateChallengeAdminStatusAction } from './services/actions/update-challenge-status.admin.service';
import { UpdateChallengeCreatorStatusAction } from './services/actions/update-challenge-status.creator.service';
import { ChallengesAdminSettingsService } from './services/challenge-settings/challenges-admin-settings.service';
import { ChallengesCreatorSettingsService } from './services/challenge-settings/challenges-creator-settings.service';
import { ChallengeTemplateAdminService } from './services/challenge-template/challenge-template-admin.service';
import { ChallengeTemplateCreatorService } from './services/challenge-template/challenge-template-creator.service';
import { ChallengesAdminService } from './services/challenges-admin.service';
import { ChainAdminService } from './services/challenges-chain/challenges.chain.admin.service';
import { ChainCreatorService } from './services/challenges-chain/challenges.chain.creator.service';
import { ChainSystemService } from './services/challenges-chain/challenges.chain.system.service';
import { ChainUserService } from './services/challenges-chain/challenges.chain.user.service';
import { ChallengesChainAdminSettingsService } from './services/challenges-chain/settings/challenges-chain-admin-settings.service';
import { ChallengesChainCreatorSettingsService } from './services/challenges-chain/settings/challenges-chain-creator-settings.service';
import { ChallengesProgressHistoryCreatorService } from './services/challenges-creator-history.service';
import { ChallengesCreatorReviewService } from './services/challenges-creator-review.creator.service';
import { ChallengesCreatorService } from './services/challenges-creator.service';
import { ChallengesExternalService } from './services/challenges-external.service';
import { ChallengesHistoryService } from './services/challenges-history.service';
import { ChallengesMetaSystemService } from './services/challenges-meta/challenges.meta.system.service';
import { ChallengeProviderAdminService } from './services/challenges-providers/challenge-provider-admin.service';
import { ChallengesPublicService } from './services/challenges-public.service';
import { ChallengesSettingsService } from './services/challenges-settings.service';
import { ChallengesUserService } from './services/challenges-user.service';
import { ChallengesService } from './services/challenges.service';
import { ChallengesSubscriptionService } from './services/challenges.subscription.service';
import { ChainValidationService } from './services/validation/chain.validation';
import { ChallengeValidationService } from './services/validation/challenge.validation';
import { ChallengeProviderStrategyModule } from './strategy/strategy.module';

@Module({
  imports: [
    ChallengeProviderStrategyModule,
    RedisModule,
    StreamApiIntegrationModule,
    FilesModule,
    TransactionsModule,
    AchievementsModule,
    SupportTicketsModule,
  ],
  controllers: [
    ChallengesCreatorController,
    ChallengeProviderCreatorController,
    ChallengeTemplateCreatorController,
    ChallengeTemplateAdminController,
    ChallengesUserController,
    ChallengesReviewCreatorController,
    ChallengesReviewAdminController,
    ChallengesAdminController,
    ChallengeAdminSettingsController,
    ChallengeCreatorSettingsController,

    ChainAdminController,
    ChainCreatorController,
    ChainUserController,
    ChainAdminSettingsController,
    ChainCreatorSettingsController,

    ChallengesProgressHistoryCreatorController,
    ChallengesProgressHistoryAdminController,

    ChallengesPublicController,
  ],
  providers: [
    ChallengesCreatorReviewService,
    ChallengesAdminReviewService,
    ChallengesExternalService,
    ChallengesCreatorService,
    ChallengesUserService,
    ChallengeTemplateAdminService,
    ChallengeTemplateCreatorService,
    ChallengeProviderAdminService,
    UpdateChallengeCreatorStatusAction,
    UpdateChallengeAdminStatusAction,
    ChallengesAdminService,
    ChallengesService,
    ChallengesSettingsService,
    ChallengesAdminSettingsService,
    ChallengesCreatorSettingsService,
    ChallengeValidationService,

    ChainAdminService,
    ChainCreatorService,
    ChainUserService,
    ChallengesChainAdminSettingsService,
    ChallengesChainCreatorSettingsService,
    ChainValidationService,
    ChainSystemService,

    ChallengesMetaSystemService,
    ChallengesHistoryService,
    ChallengesSubscriptionService,

    ChallengesProgressHistoryCreatorService,
    ChallengesProgressHistoryAdminService,

    ChallengesPublicService,
  ],
  exports: [ChallengesService, ChallengesSubscriptionService],
})
export class ChallengesModule {}
