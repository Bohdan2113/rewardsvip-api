import { ConfigService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { DateTime } from 'luxon';
import { ApiPlatformInterface } from '../contracts/platform.interface';
import { DiscordApiUrl } from '../provider-api/discord/constants/discord.constants';
import { DiscordRefreshResponse } from '../provider-api/discord/types/discord-refresh.type';
import { ProviderAppToken, ProviderRefreshToken } from '../types/refresh.type';

@Injectable()
export class ApiDiscordProvider implements ApiPlatformInterface {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  public readonly providerKey = ProviderEnum.DISCORD;

  public async request<T = Record<string, unknown>>(
    opts: AxiosRequestConfig,
    accessToken: string,
  ): Promise<AxiosResponse<T>> {
    return await this.http.axiosRef.request<T>({
      baseURL: `${DiscordApiUrl}`,
      ...opts,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Client-Id': this.config.get('DISCORD_CLIENT_ID'),
      },
    });
  }

  public async refreshToken(refreshToken: string): Promise<ProviderRefreshToken> {
    const response = await this.http.axiosRef.postForm<DiscordRefreshResponse>(
      `${DiscordApiUrl}/oauth2/token`,
      {
        grant_type: 'refresh_token',
        client_id: this.config.get('DISCORD_CLIENT_ID'),
        client_secret: this.config.get('DISCORD_CLIENT_SECRET'),
        refresh_token: refreshToken,
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: DateTime.utc().plus({ seconds: response.data.expires_in }).toJSDate(),
    };
  }

  refreshAppToken(): Promise<ProviderAppToken> {
    throw new Error('Method not implemented.');
  }
}
