import { ConfigService } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { StrategyOptions } from 'passport-oauth2';
import { SteamStrategyOptions, Strategy } from 'passport-steam';
import { SteamOpenIdUserProfile } from 'passport-steam-openid';
import { ProviderEnum } from '../../../libs/common/src/prisma/.generated/client';
import { AuthPublicService } from '../services/auth.public.service';
import { OAuthStateRequest, applyOAuthStateFromRequest } from '../utils/apply-oauth-state-from-request.util';
import { OAuthProfile, OAuthStrategy } from './abstract.strategy';

@Injectable()
export class SteamStrategy
  extends PassportStrategy<typeof Strategy>(Strategy, ProviderEnum.STEAM)
  implements OAuthStrategy<SteamOpenIdUserProfile>
{
  protected readonly logger = new Logger(SteamStrategy.name);

  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
    private readonly authService: AuthPublicService,
  ) {
    super({
      passReqToCallback: true,
      realm: config.get('APP_BE_ORIGIN'),
      apiKey: config.get('STEAM_API_KEY'),
      returnURL: new URL('/common/auth/login/steam/callback', config.get('APP_BE_ORIGIN')).toString(),
    } satisfies SteamStrategyOptions);
  }

  public formatProfile(
    profile: SteamOpenIdUserProfile,
    accessToken: string,
    refreshToken: string,
  ): OAuthProfile<SteamOpenIdUserProfile> {
    return {
      ...profile,
      oauth: {
        accessToken,
        refreshToken,

        provider: ProviderEnum.STEAM,
        isVerified: true,

        accountId: String(profile.steamid),
        accountSlug: profile.personaname,
      },
    };
  }

  public async authenticate(request: OAuthStateRequest, options: Partial<StrategyOptions>) {
    await applyOAuthStateFromRequest(this.jwtService, request);
    return super.authenticate(request, options);
  }

  async validate(request: Request, _identifier: string, profile: { _json: SteamOpenIdUserProfile }) {
    const oauthProfile = this.formatProfile(profile._json, 'accessToken', 'refreshToken');
    const user = await this.authService.registerUserViaSteam(request, oauthProfile);
  }
}
