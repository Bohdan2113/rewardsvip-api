import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { DateTime } from 'luxon';
import { ApiPlatformInterface } from '../contracts/platform.interface';
import { OauthApiRepository } from '../repository/oauth.repository';
import { PrismaOauth, ProviderAppToken, ProviderRefreshPayload } from '../types/refresh.type';
import axios from 'axios';

@Injectable()
export class TokenService {
  constructor(private readonly oauthRepo: OauthApiRepository) {}

  async getTokenOrFail(accountId: string, provider: ProviderEnum) {
    const rec = await this.oauthRepo.getAccountTokens(accountId, provider);

    if (!rec) {
      throw new BadRequestException({ code: 'OAUTH_TOKEN_NOT_FOUND' });
    }

    return rec;
  }

  async getAppToken(provider: ProviderEnum): Promise<ProviderAppToken | null> {
    const rec = await this.oauthRepo.getAppToken(provider);

    if (!rec) {
      return null;
    }

    return rec;
  }

  async ensureAppValid(api: ApiPlatformInterface, tokenData: ProviderAppToken | null) {
    if (!tokenData) {
      return this.appRefreshToken(api, api.providerKey);
    }

    const now = DateTime.utc();
    const expDt = tokenData.tokenExpiresAt
      ? DateTime.fromJSDate(tokenData.tokenExpiresAt).toUTC()
      : DateTime.fromMillis(0);
    if (expDt > now) {
      return { accessToken: tokenData.accessToken };
    }

    return this.appRefreshToken(api, api.providerKey);
  }

  async appRefreshToken(api: ApiPlatformInterface, provider: ProviderEnum) {
    try {
      const data = await api.refreshAppToken();
      await this.oauthRepo.upsertAppToken(provider, data);
      return { accessToken: data.accessToken };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        throw new BadRequestException({ code: 'OAUTH_CANT_CREATE_APP_TOKEN' });
      }
      throw err;
    }
  }

  async ensureValid(
    api: ApiPlatformInterface,
    tokenData: PrismaOauth,
    payload: ProviderRefreshPayload,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const now = DateTime.utc();
    const expDt = tokenData.accessTokenExpiresAt
      ? DateTime.fromJSDate(tokenData.accessTokenExpiresAt).toUTC()
      : DateTime.fromMillis(0);
    if (expDt > now) {
      return { accessToken: tokenData.accessToken, refreshToken: tokenData.refreshToken };
    }

    return this.refresh(api, payload);
  }

  async refresh(api: ApiPlatformInterface, { refreshToken, accountId }: ProviderRefreshPayload) {
    try {
      const data = await api.refreshToken(refreshToken);
      await this.oauthRepo.updateNewTokens({ accountId, provider: api.providerKey, refreshToken }, data);
      return { accessToken: data.accessToken, refreshToken: data.refreshToken };
    } catch (err) {
      if (axios.isAxiosError(err)) {
        throw new UnauthorizedException({ code: 'OAUTH_REFRESHER_EXPIRED' });
      }
      throw err;
    }
  }
}
