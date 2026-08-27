import { FactoryProvider, Module, Provider } from '@nestjs/common';
import { RedisModule } from '@app/common';
import { StreamActionsModule } from '../../stream-actions/stream.module';
import { IntegrationsStreamTrackerModule } from '../../stream-tracker/stream.module';
import { StreamApiIntegrationModule } from '../../api-provider/api.module';
import { TwitchController } from './controllers/twitch.webhook.controller';
import { AnyTwitchStrategy } from './types/twitch.types';
import { ChannelChatMessageStrategy } from './events/channel.chat.message.strategy';
import { StreamOfflineStatusStrategy } from './events/stream.offline.strategy';
import { StreamOnlineStatusStrategy } from './events/stream.online.strategy';
import { TwitchStrategyFactory } from './events/twitch-strategy.factory';
import { TwitchService } from './twitch.service';

const strategyProviders: Provider<AnyTwitchStrategy>[] = [
  ChannelChatMessageStrategy,
  StreamOfflineStatusStrategy,
  StreamOnlineStatusStrategy,
];

export const twitchStrategiesProvider: FactoryProvider<AnyTwitchStrategy[]> = {
  provide: 'TWITCH_STRATEGIES',
  useFactory: (...strategies: AnyTwitchStrategy[]) => strategies,
  inject: [ChannelChatMessageStrategy, StreamOfflineStatusStrategy, StreamOnlineStatusStrategy],
};

@Module({
  imports: [RedisModule, StreamActionsModule, IntegrationsStreamTrackerModule, StreamApiIntegrationModule],
  controllers: [TwitchController],
  providers: [TwitchService, twitchStrategiesProvider, TwitchStrategyFactory, ...strategyProviders],
})
export class IntegrationTwitchModule {}
