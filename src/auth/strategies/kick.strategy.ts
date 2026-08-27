import { ConfigService } from '@app/common/config';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { AuthErrorCodes } from '@app/common/exception/error-domains/auth-errors.domain';
import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { OAuth2Scopes, User } from 'kick-api-types/payloads';
import { APIBasePath, APIUrl, OAuth2AuthorizationUrl, RESTGetUsersResult, Routes } from 'kick-api-types/rest';
import { Strategy, StrategyOptions, StrategyOptionsWithRequest } from 'passport-oauth2';
import { AuthPublicService } from '../services/auth.public.service';
import { applyOAuthStateFromRequest, OAuthStateRequest } from '../utils/apply-oauth-state-from-request.util';
import { fetchWithRetry } from '../utils/fetch-with-retry.util';
import { OAuthProfile, OAuthStrategy } from './abstract.strategy';

@Injectable()
export class KickStrategy
  extends PassportStrategy<typeof Strategy, Express.User>(Strategy, ProviderEnum.KICK)
  implements OAuthStrategy<User>
{
  constructor(
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
    private readonly config: ConfigService,
    private readonly authService: AuthPublicService,
  ) {
    super({
      pkce: true,
      state: true,
      passReqToCallback: true,
      scope: KickStrategy.scope,

      clientID: config.get('KICK_CLIENT_ID'),
      clientSecret: config.get('KICK_CLIENT_SECRET'),

      tokenURL: new URL(Routes.OAuthToken(), OAuth2AuthorizationUrl).toString(),
      authorizationURL: new URL(Routes.OAuthAuthorize(), OAuth2AuthorizationUrl).toString(),

      callbackURL: new URL('/common/auth/login/kick/callback', config.get('APP_BE_ORIGIN')).toString(),
    } satisfies StrategyOptionsWithRequest);
  }

  static scope: string[] = [
    OAuth2Scopes.UserRead,
    OAuth2Scopes.ChatWrite,
    OAuth2Scopes.ChannelRead,
    OAuth2Scopes.ChannelWrite,
    OAuth2Scopes.EventsSubscribe,
  ];

  public formatProfile(profile: User, accessToken: string, refreshToken: string): OAuthProfile<User> {
    return {
      ...profile,
      oauth: {
        accessToken,
        refreshToken,

        provider: ProviderEnum.KICK,
        isVerified: !!profile.email,

        accountId: String(profile.user_id),
        accountSlug: profile.name.replace(/[^a-z0-9]/gi, '-').toLowerCase(),
      },
    };
  }

  public async authenticate(request: OAuthStateRequest, options: Partial<StrategyOptions>) {
    await applyOAuthStateFromRequest(this.jwtService, request);
    return super.authenticate(request, options);
  }

  public async userProfile(accessToken: string, done: (err?: Error | null, profile?: User) => void) {
    const kickProfileUnavailable = () =>
      new BadRequestException({
        code: AuthErrorCodes.KICK_PROFILE_UNAVAILABLE,
        message: 'Unable to fetch Kick profile',
      });

    try {
      const profile = await fetchWithRetry(
        () =>
          this.httpService.axiosRef.get<RESTGetUsersResult>(new URL(APIBasePath + Routes.Users(), APIUrl).toString(), {
            headers: { Authorization: this._oauth2.buildAuthHeader(accessToken) },
            timeout: 12_000,
          }),
        { maxAttempts: 3, backoffMs: 500 },
      );

      if (!profile.data.data[0]) {
        return done(kickProfileUnavailable());
      }

      return done(null, profile.data.data[0]);
    } catch {
      return done(kickProfileUnavailable());
    }
  }

  public async validate(request: Request, accessToken: string, refreshToken: string, profile: User) {
    const oauthProfile = this.formatProfile(profile, accessToken, refreshToken);
    return await this.authService.registerUserViaKick(request, oauthProfile);
  }
}
