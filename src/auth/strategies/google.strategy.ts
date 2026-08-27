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
import { GOOGLE_AUTH_URL, GOOGLE_TOKEN_URL, GOOGLE_USER_URL } from './auth-provider/google/google.const';
import { GoogleUserProfile } from './auth-provider/google/google.types';

@Injectable()
export class GoogleStrategy
  extends PassportStrategy<typeof Strategy, Express.User>(Strategy, ProviderEnum.GOOGLE)
  implements OAuthStrategy<GoogleUserProfile>
{
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
    private readonly authService: AuthPublicService,
  ) {
    super({
      authorizationURL: GOOGLE_AUTH_URL,
      tokenURL: GOOGLE_TOKEN_URL,
      clientID: config.get('GOOGLE_CLIENT_ID'),
      clientSecret: config.get('GOOGLE_SECRET'),
      callbackURL: new URL('/common/auth/login/google/callback', config.get('APP_BE_ORIGIN')).toString(),

      state: true,
      passReqToCallback: true,
      scope: GoogleStrategy.scope,
    } satisfies StrategyOptionsWithRequest);
  }

  static scope: string[] = ['profile', 'email'];

  public formatProfile(
    profile: GoogleUserProfile,
    accessToken: string,
    refreshToken: string,
  ): OAuthProfile<GoogleUserProfile> {
    return {
      ...profile,
      oauth: {
        accessToken,
        refreshToken,

        provider: ProviderEnum.GOOGLE,
        isVerified: profile.email_verified,

        accountId: String(profile.sub),
        accountSlug: crypto.randomUUID(),
      },
    };
  }

  public authorizationParams(): Record<string, string> {
    return {
      access_type: 'offline',
      prompt: 'consent',
    };
  }

  public async authenticate(request: OAuthStateRequest, options: Partial<StrategyOptions>) {
    await applyOAuthStateFromRequest(this.jwtService, request);
    return super.authenticate(request, options);
  }

  public async userProfile(accessToken: string, done: (err?: Error | null, profile?: GoogleUserProfile) => void) {
    const response = await this.httpService.axiosRef.get(GOOGLE_USER_URL, {
      headers: { Authorization: this._oauth2.buildAuthHeader(accessToken) },
    });

    return done(null, response.data);
  }

  public async validate(request: Request, accessToken: string, refreshToken: string, profile: GoogleUserProfile) {
    const oauthProfile = this.formatProfile(profile, accessToken, refreshToken);
    return await this.authService.registerUserViaGoogle(request, oauthProfile);
  }
}
