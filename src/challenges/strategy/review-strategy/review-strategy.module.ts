import { Module, OnModuleInit } from '@nestjs/common';
import { FilesModule } from 'src/files/files.module';
import { StreamApiIntegrationModule } from 'src/streams/api-provider/api.module';
import { DiscordReviewStrategy } from './discord/discord.review';
import { ChallengeReviewStrategyRegistry } from './review-strategy.registry';
import { DiscordReviewStrategyModule } from './discord/review-discord.module';

@Module({
  imports: [FilesModule, StreamApiIntegrationModule, DiscordReviewStrategyModule],
  providers: [ChallengeReviewStrategyRegistry],
  exports: [ChallengeReviewStrategyRegistry],
})
export class ChallengeProviderReviewStrategyModule implements OnModuleInit {
  constructor(
    private readonly registry: ChallengeReviewStrategyRegistry,
    private readonly discord: DiscordReviewStrategy,
  ) {}

  onModuleInit() {
    this.registry.register(this.discord);
  }
}
