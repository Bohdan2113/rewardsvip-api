import { Module } from '@nestjs/common';
import { StreamApiIntegrationModule } from 'src/streams/api-provider/api.module';
import { TransactionsModule } from '../../../../transactions/transactions.module';
import { ChallengesExternalService } from '../../../services/challenges-external.service';
import { DiscordReviewStrategy } from './discord.review';
import { DiscordSubscribeAutoReview } from './review-actions/subscribe-review.action';

@Module({
  imports: [StreamApiIntegrationModule, TransactionsModule],
  providers: [DiscordReviewStrategy, ChallengesExternalService, DiscordSubscribeAutoReview],
  exports: [DiscordReviewStrategy],
})
export class DiscordReviewStrategyModule {}
