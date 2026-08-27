import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ChallengesModule } from 'src/challenges/challenges.module';
import { StreamApiIntegrationModule } from 'src/streams/api-provider/api.module';
import { StreamsModule } from 'src/streams/streams.module';
import { CryptrModule, RedisModule } from '../../libs/common/src';
import { AuthSessionSerializer } from './auth.serializer';
import { AuthPublicController } from './controllers/auth.public.controller';
import { AuthUserController } from './controllers/auth.user.controller';
import { AuthNotificationsService } from './services/auth.notifications.service';
import { AuthPublicService } from './services/auth.public.service';
import { AuthUserService } from './services/auth.user.service';
import { DiscordStrategy } from './strategies/discord.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { KickStrategy } from './strategies/kick.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { SteamStrategy } from './strategies/steam.strategy';
import { TwitchStrategy } from './strategies/twitch.strategy';

@Module({
  imports: [
    PassportModule.register({ session: true }),
    RedisModule,
    StreamApiIntegrationModule,
    ChallengesModule,
    StreamsModule,
    CryptrModule,
  ],
  controllers: [AuthPublicController, AuthUserController],
  providers: [
    AuthPublicService,
    AuthUserService,
    AuthSessionSerializer,
    LocalStrategy,
    DiscordStrategy,
    KickStrategy,
    SteamStrategy,
    TwitchStrategy,
    GoogleStrategy,
    AuthNotificationsService,
  ],
  exports: [AuthPublicService],
})
export class AuthModule {}
