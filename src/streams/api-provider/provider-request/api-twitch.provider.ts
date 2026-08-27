import { ConfigService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { DateTime } from 'luxon';
import { ApiPlatformInterface } from '../contracts/platform.interface';
import { TwitchApiUrl, TwitchOAuth2AuthorizationUrl } from '../provider-api/twitch/constants/twitch.constants';
import { TwitchRefreshResponse } from '../provider-api/twitch/types/twitch-refresh.type';
import { ProviderAppToken, ProviderRefreshToken } from '../types/refresh.type';

@Injectable()
export class ApiTwitchProvider implements ApiPlatformInterface {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  public readonly providerKey = ProviderEnum.TWITCH;

  public async request<T = Record<string, unknown>>(
    opts: AxiosRequestConfig,
    accessToken: string,
  ): Promise<AxiosResponse<T>> {
    return await this.http.axiosRef.request<T>({
      baseURL: `${TwitchApiUrl}`,
      ...opts,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Client-Id': this.config.get('TWITCH_CLIENT_ID'),
      },
    });
  }

  public async refreshToken(refreshToken: string): Promise<ProviderRefreshToken> {
    const response = await this.http.axiosRef.postForm<TwitchRefreshResponse>(
      `${TwitchOAuth2AuthorizationUrl}/oauth2/token`,
      {
        grant_type: 'refresh_token',
        client_id: this.config.get('TWITCH_CLIENT_ID'),
        client_secret: this.config.get('TWITCH_SECRET'),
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

  public async refreshAppToken(): Promise<ProviderAppToken> {
    const response = await this.http.axiosRef.post<TwitchRefreshResponse>(
      `${TwitchOAuth2AuthorizationUrl}/oauth2/token`,
      {
        grant_type: 'client_credentials',
        client_id: this.config.get('TWITCH_CLIENT_ID'),
        client_secret: this.config.get('TWITCH_SECRET'),
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    return {
      accessToken: response.data.access_token,
      tokenExpiresAt: DateTime.utc().plus({ seconds: response.data.expires_in }).toJSDate(),
    };
  }
}
