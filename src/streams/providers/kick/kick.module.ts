import { RedisModule } from '@app/common';
import { FactoryProvider, Module, Provider } from '@nestjs/common';
import { StreamApiIntegrationModule } from '../../api-provider/api.module';
import { StreamActionsModule } from '../../stream-actions/stream.module';
import { IntegrationsStreamTrackerModule } from '../../stream-tracker/stream.module';
import { KickController } from './controllers/kick.webhook.controller';
import { ChatMessageSentStrategy } from './events/chat-message-sent.strategy';
import { KickStrategyFactory } from './events/kick-strategy.factory';
import { LivestreamStatusStrategy } from './events/livestream-status.strategy';
import { StreamMetadataStrategy } from './events/stream-metadata.strategy';
import { KickService } from './kick.service';
import { AnyKickStrategy } from './types/kick.types';

const strategyProviders: Provider<AnyKickStrategy>[] = [
  LivestreamStatusStrategy,
  ChatMessageSentStrategy,
  StreamMetadataStrategy,
];

export const KickStrategiesProvider: FactoryProvider<AnyKickStrategy[]> = {
  provide: 'KICK_STRATEGIES',
  useFactory: (...strategies: AnyKickStrategy[]) => strategies,
  inject: [LivestreamStatusStrategy, ChatMessageSentStrategy, StreamMetadataStrategy],
};

@Module({
  imports: [RedisModule, StreamActionsModule, IntegrationsStreamTrackerModule, StreamApiIntegrationModule],
  controllers: [KickController],
  providers: [KickService, KickStrategiesProvider, KickStrategyFactory, ...strategyProviders],
})
export class IntegrationKickModule {}
