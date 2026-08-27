import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { BadRequestException, HttpStatus, Injectable, InternalServerErrorException } from '@nestjs/common';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiPlatformInterface } from '../contracts/platform.interface';
import { ApiDiscordProvider } from '../provider-request/api-discord.provider';
import { ApiKickProvider } from '../provider-request/api-kick.provider';
import { ApiTwitchProvider } from '../provider-request/api-twitch.provider';
import { ProviderRefreshPayload } from '../types/refresh.type';
import { TokenService } from './token.service';

@Injectable()
export class ApiProviderManager {
  private readonly strategies: Record<string, ApiPlatformInterface>;

  constructor(
    private readonly tokenService: TokenService,
    private readonly apiKick: ApiKickProvider,
    private readonly apiTwitch: ApiTwitchProvider,
    private readonly apiDiscord: ApiDiscordProvider,
  ) {
    this.strategies = {
      [this.apiKick.providerKey]: this.apiKick,
      [this.apiTwitch.providerKey]: this.apiTwitch,
      [this.apiDiscord.providerKey]: this.apiDiscord,
    };
  }

  async appProviderRequest<T = any>(provider: ProviderEnum, opts: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    const api = this.strategies[provider];

    if (!api) {
      throw new Error(`Unknown platform: ${provider}`);
    }

    const tokenData = await this.tokenService.getAppToken(provider);
    const { accessToken } = await this.tokenService.ensureAppValid(api, tokenData);

    try {
      return await api.request<T>(opts, accessToken);
    } catch (error: unknown) {
      return this.handleAppUnauthorized(error, api, opts);
    }
  }

  async request<T = any>(
    provider: ProviderEnum,
    accountId: string,
    opts: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    const api = this.strategies[provider];

    if (!api) {
      throw new Error(`Unknown platform: ${provider}`);
    }

    const tokenData = await this.tokenService.getTokenOrFail(accountId, provider);
    const { accessToken, refreshToken } = await this.tokenService.ensureValid(api, tokenData, {
      accountId,
      provider: tokenData.provider,
      refreshToken: tokenData.refreshToken,
    });

    try {
      return await api.request<T>(opts, accessToken);
    } catch (error: unknown) {
      return this.handleUnauthorized<T>(error, api, { accountId, provider, refreshToken }, opts);
    }
  }

  private async handleUnauthorized<T>(
    error: unknown,
    api: ApiPlatformInterface,
    payload: ProviderRefreshPayload,
    opts: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    if (axios.isAxiosError(error) && error.response?.status === HttpStatus.UNAUTHORIZED) {
      const tokens = await this.tokenService.refresh(api, payload);
      return api.request<T>(opts, tokens.accessToken);
    }

    if (axios.isAxiosError(error)) {
      throw new BadRequestException({
        message: JSON.stringify({ ...error?.response?.data, status: error.response?.status }),
        code: 'SYSTEM_AXIOS_ERROR',
      });
    }

    throw new InternalServerErrorException({ code: 'SYSTEM_AXIOS_ERROR' });
  }

  private async handleAppUnauthorized<T>(
    error: unknown,
    api: ApiPlatformInterface,
    opts: AxiosRequestConfig,
  ): Promise<AxiosResponse<T>> {
    if (axios.isAxiosError(error) && error.response?.status === HttpStatus.UNAUTHORIZED) {
      const tokens = await this.tokenService.appRefreshToken(api, api.providerKey);
      return api.request<T>(opts, tokens.accessToken);
    }

    if (axios.isAxiosError(error)) {
      throw new BadRequestException({ message: JSON.stringify(error?.response?.data), code: 'SYSTEM_AXIOS_ERROR' });
    }

    throw new InternalServerErrorException({ code: 'SYSTEM_AXIOS_ERROR' });
  }
}
