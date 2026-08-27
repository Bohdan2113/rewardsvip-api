import { BadRequestException, Logger, UnauthorizedException } from '@nestjs/common';
import axios from 'axios';
import crypto from 'crypto';
import { Strategy, VerifyCallback } from 'passport-custom';
import { OpenIdParams, SteamAuthUser, SteamStrategyConfig } from './openid.types';
import {
  OpenId,
  OpenIdUrl,
  SteamApiPaths,
  SteamContentType,
  SteamMessages,
  SteamUrls,
  SteamValidation,
} from './steam-openid.const';

export class SteamStrategyBase extends Strategy {
  private readonly apiKey: string;
  private readonly appOrigin: string;
  private readonly redirectUrl: string;

  protected readonly logger = new Logger(SteamStrategyBase.name);

  constructor(verify: VerifyCallback, config: SteamStrategyConfig) {
    super(verify);

    this.apiKey = config.apiKey;
    this.appOrigin = config.appOrigin;
    this.redirectUrl = config.returnUrl;
  }

  public getSteamAuthUrl(): string {
    const params = new URLSearchParams({
      [OpenId.QueryKeys.NS]: OpenId.Params.NS,
      [OpenId.QueryKeys.MODE]: OpenId.Params.MODE_CHECKID_SETUP,
      [OpenId.QueryKeys.RETURN_TO]: this.redirectUrl,
      [OpenId.QueryKeys.REALM]: this.appOrigin,
      [OpenId.QueryKeys.IDENTITY]: OpenId.Params.IDENTIFIER_SELECT,
      [OpenId.QueryKeys.CLAIMED_ID]: OpenId.Params.IDENTIFIER_SELECT,
    });

    return OpenIdUrl(params);
  }

  private async verifySignature(params: OpenIdParams): Promise<boolean> {
    try {
      const verificationParams = new URLSearchParams({
        ...params,
        [OpenId.QueryKeys.MODE]: OpenId.Params.MODE_CHECK_AUTHENTICATION,
      });

      const { data } = await axios.post<string>(SteamUrls.OPENID_LOGIN, String(verificationParams), {
        headers: {
          'Content-Type': SteamContentType,
        },
      });

      return data.includes(SteamValidation.VALID_RESPONSE);
    } catch (error) {
      this.logger.error('verifySignature', error);
      return false;
    }
  }

  private systemObfuscateKey(steamId: string): string {
    return crypto.createHash('sha256').update(steamId).digest('hex').slice(0, 24);
  }

  protected extractSteamId(claimedId: string): string {
    const steamId = claimedId.split('/').pop();

    if (steamId === undefined) {
      throw new UnauthorizedException({
        message: SteamMessages.INVALID_SIGNATURE,
        code: 'AUTH_STEAM_CANT_EXTRACT_STEAM_ID',
      });
    }

    return steamId;
  }

  protected async validateSteamCallback(params: any): Promise<SteamAuthUser | undefined> {
    const isValid = await this.verifySignature(params);

    if (!isValid) {
      this.logger.error(SteamMessages.INVALID_SIGNATURE);
      throw new BadRequestException({ message: SteamMessages.INVALID_SIGNATURE, code: 'AUTH_INVALID_SIGNATURE' });
    }

    const steamId = this.extractSteamId(params[OpenId.QueryKeys.CLAIMED_ID]);

    return await this.getSteamProfile(steamId);
  }

  protected async getSteamProfile(steamId: string): Promise<SteamAuthUser | undefined> {
    try {
      const steamUrl = SteamApiPaths.GET_PLAYER_SUMMARIES(this.apiKey, steamId);
      const { data } = await axios.get(steamUrl);
      const player = data.response.players[0];

      if (!player) {
        return undefined;
      }

      const profile: SteamAuthUser = {
        steamId: steamId,
        avatar: player.avatar,
        username: player.personaname,
        uniqueKey: this.systemObfuscateKey(steamId),
      };

      return profile;
    } catch (error) {
      this.logger.error(SteamMessages.PROFILE_ERROR, error);
      return undefined;
    }
  }
}
