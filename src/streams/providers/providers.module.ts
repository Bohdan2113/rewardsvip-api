import { RedisModule } from '@app/common';
import { Module } from '@nestjs/common';
import { IntegrationKickModule } from './kick/kick.module';
import { IntegrationTwitchModule } from './twitch/twitch.module';

@Module({ imports: [RedisModule, IntegrationKickModule, IntegrationTwitchModule] })
export class IntegrationProviderModule {}
