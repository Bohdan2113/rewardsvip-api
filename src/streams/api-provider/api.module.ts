import { CryptrModule, RedisModule } from '@app/common';
import { Module } from '@nestjs/common';
import { ApiProviderManager } from './manager/api.manager';
import { TokenService } from './manager/token.service';
import { DiscordApiService } from './provider-api/discord/discord.api';
import { KickApiService } from './provider-api/kick/kick.api';
import { TwitchApiService } from './provider-api/twitch/twitch.api';
import { ApiDiscordProvider } from './provider-request/api-discord.provider';
import { ApiKickProvider } from './provider-request/api-kick.provider';
import { ApiTwitchProvider } from './provider-request/api-twitch.provider';
import { OauthApiRepository } from './repository/oauth.repository';

@Module({
  imports: [RedisModule, CryptrModule],
  providers: [
    ApiProviderManager,
    ApiKickProvider,
    ApiTwitchProvider,
    ApiDiscordProvider,
    OauthApiRepository,
    TokenService,
    KickApiService,
    TwitchApiService,
    DiscordApiService,
  ],
  exports: [KickApiService, TwitchApiService, DiscordApiService],
})
export class StreamApiIntegrationModule {}
