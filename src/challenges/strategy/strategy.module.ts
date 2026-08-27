import { Module, OnModuleInit } from '@nestjs/common';
import { FilesModule } from 'src/files/files.module';
import { StreamApiIntegrationModule } from 'src/streams/api-provider/api.module';
import { ChallengesExternalService } from '../services/challenges-external.service';
import { ChallengesNotificationsService } from '../services/challenges.notifications.service';
import { ChallengeCasinoStrategyRegistry } from './providers/external/casino/casino-strategies/casino-strategy.registry';
import { WagerExternalStrategy } from './providers/external/casino/casino-strategies/wager.strategy';
import { ChallengeCasinoStrategy } from './providers/external/casino/casino.strategy';
import { ChallengeDiscordStrategy } from './providers/external/discord.strategy';
import { ChallengeKickStrategy } from './providers/external/kick.strategy';
import { ChallengeOtherStrategy } from './providers/external/other.strategy';
import { ChallengeTwitchStrategy } from './providers/external/twitch.strategy';
import { LevelInternalStrategy } from './providers/internal/local-strategies/level.strategy';
import { ChallengeLocalStrategyRegistry } from './providers/internal/local-strategies/local-strategy.registry';
import { LoginInternalStrategy } from './providers/internal/local-strategies/login.strategy';
import { ProfileInternalStrategy } from './providers/internal/local-strategies/profile.strategy';
import { ChallengeLocalStrategy } from './providers/internal/local.strategy';
import { ChallengeProviderReviewStrategyModule } from './review-strategy/review-strategy.module';
import { ChallengeStrategyRegistry } from './strategy.registry';

@Module({
  imports: [FilesModule, StreamApiIntegrationModule, ChallengeProviderReviewStrategyModule],
  providers: [
    ChallengeDiscordStrategy,
    ChallengeKickStrategy,
    ChallengeTwitchStrategy,
    ChallengeOtherStrategy,
    ChallengeLocalStrategy,

    ChallengeStrategyRegistry,
    ChallengeLocalStrategyRegistry,
    ChallengeCasinoStrategyRegistry,
    ChallengeCasinoStrategy,

    LoginInternalStrategy,
    ProfileInternalStrategy,
    LevelInternalStrategy,
    WagerExternalStrategy,

    ChallengesExternalService,
    ChallengesNotificationsService,
  ],
  exports: [
    ChallengeStrategyRegistry,
    ChallengeDiscordStrategy,
    ChallengeKickStrategy,
    ChallengeTwitchStrategy,
    ChallengeOtherStrategy,
    ChallengesNotificationsService,
  ],
})
export class ChallengeProviderStrategyModule implements OnModuleInit {
  constructor(
    private readonly registry: ChallengeStrategyRegistry,
    private readonly discord: ChallengeDiscordStrategy,
    private readonly kick: ChallengeKickStrategy,
    private readonly twitch: ChallengeTwitchStrategy,
    private readonly other: ChallengeOtherStrategy,

    private readonly local: ChallengeLocalStrategy,
    private readonly casino: ChallengeCasinoStrategy,
  ) {}

  onModuleInit() {
    this.registry.register(this.discord);
    this.registry.register(this.kick);
    this.registry.register(this.twitch);
    this.registry.register(this.other);
    this.registry.register(this.local);
    this.registry.register(this.casino);
  }
}
