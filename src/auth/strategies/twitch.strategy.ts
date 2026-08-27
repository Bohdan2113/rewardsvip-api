import { ConfigService } from '@app/common/config';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy, StrategyOptions, StrategyOptionsWithRequest } from 'passport-oauth2';
import { AuthPublicService } from '../services/auth.public.service';
import { OAuthStateRequest, applyOAuthStateFromRequest } from '../utils/apply-oauth-state-from-request.util';
import { OAuthProfile, OAuthStrategy } from './abstract.strategy';
import { TWITCH_AUTH_URL, TWITCH_TOKEN_URL, TWITCH_USER_URL } from './auth-provider/twitch/twitch.const';
import { TwitchUserProfile } from './auth-provider/twitch/twitch.types';

@Injectable()
export class TwitchStrategy
  extends PassportStrategy<typeof Strategy, Express.User>(Strategy, ProviderEnum.TWITCH)
  implements OAuthStrategy<TwitchUserProfile>
{
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
    private readonly authService: AuthPublicService,
  ) {
    super({
      authorizationURL: TWITCH_AUTH_URL,
      tokenURL: TWITCH_TOKEN_URL,

      clientID: config.get('TWITCH_CLIENT_ID'),
      clientSecret: config.get('TWITCH_SECRET'),

      callbackURL: new URL('/common/auth/login/twitch/callback', config.get('APP_BE_ORIGIN')).toString(),

      state: true,
      passReqToCallback: true,
      scope: TwitchStrategy.scope,
    } satisfies StrategyOptionsWithRequest);
  }

  static scope: string[] = [
    'chat:read',
    'chat:edit',
    'user:bot',
    'channel:bot',
    'user:read:chat',
    'user:read:email',
    'user:write:chat',
    'user:read:follows',
  ];

  public formatProfile(
    profile: TwitchUserProfile,
    accessToken: string,
    refreshToken: string,
  ): OAuthProfile<TwitchUserProfile> {
    return {
      ...profile,
      oauth: {
        accessToken,
        refreshToken,

        provider: ProviderEnum.TWITCH,
        isVerified: !!profile.email,

        accountId: String(profile.id),
        accountSlug: String(profile.login).toLowerCase(),
      },
    };
  }

  public async authenticate(request: OAuthStateRequest, options: Partial<StrategyOptions>) {
    await applyOAuthStateFromRequest(this.jwtService, request);
    return super.authenticate(request, options);
  }

  public async userProfile(accessToken: string, done: (err?: Error | null, profile?: TwitchUserProfile) => void) {
    const response = await this.httpService.axiosRef.get(TWITCH_USER_URL, {
      headers: {
        Authorization: this._oauth2.buildAuthHeader(accessToken),
        'Client-Id': this.config.get('TWITCH_CLIENT_ID'),
      },
    });

    return done(null, response.data.data[0]);
  }

  public async validate(request: Request, accessToken: string, refreshToken: string, profile: TwitchUserProfile) {
    const oauthProfile = this.formatProfile(profile, accessToken, refreshToken);
    return await this.authService.registerUserViaTwitch(request, oauthProfile);
  }
}
