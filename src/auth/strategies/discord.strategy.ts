import { ConfigService } from '@app/common/config';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Profile, Strategy, StrategyOptions, StrategyOptionsWithRequest } from 'passport-discord';
import { AuthPublicService } from '../services/auth.public.service';
import { OAuthStateRequest, applyOAuthStateFromRequest } from '../utils/apply-oauth-state-from-request.util';
import { OAuthProfile, OAuthStrategy } from './abstract.strategy';

@Injectable()
export class DiscordStrategy
  extends PassportStrategy<typeof Strategy, Express.User>(Strategy, ProviderEnum.DISCORD)
  implements OAuthStrategy<Profile>
{
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
    private readonly authService: AuthPublicService,
  ) {
    super({
      state: true,
      passReqToCallback: true,
      scope: DiscordStrategy.scope,

      clientID: config.get('DISCORD_CLIENT_ID'),
      clientSecret: config.get('DISCORD_CLIENT_SECRET'),

      callbackURL: new URL('/common/auth/login/discord/callback', config.get('APP_BE_ORIGIN')).toString(),
    } satisfies StrategyOptionsWithRequest);
  }

  static scope: string[] = ['identify', 'email', 'guilds'];

  public formatProfile(profile: Profile, accessToken: string, refreshToken: string): OAuthProfile<Profile> {
    return {
      ...profile,
      oauth: {
        accessToken,
        refreshToken,

        provider: ProviderEnum.DISCORD,
        isVerified: profile.verified,

        accountId: String(profile.id),
        accountSlug: String(profile.username).toLowerCase(),
      },
    };
  }

  public async authenticate(request: OAuthStateRequest, options: Partial<StrategyOptions>) {
    await applyOAuthStateFromRequest(this.jwtService, request);
    return super.authenticate(request, options);
  }

  public async validate(request: Request, accessToken: string, refreshToken: string, profile: Profile) {
    const oauthProfile = this.formatProfile(profile, accessToken, refreshToken);
    return await this.authService.registerUserViaDiscord(request, oauthProfile);
  }
}
