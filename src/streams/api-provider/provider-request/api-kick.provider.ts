import { ConfigService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { APIUrl, OAuth2AuthorizationUrl } from 'kick-api-types/rest';
import { DateTime } from 'luxon';
import { ApiPlatformInterface } from '../contracts/platform.interface';
import { ProviderAppToken, ProviderRefreshToken } from '../types/refresh.type';

@Injectable()
export class ApiKickProvider implements ApiPlatformInterface {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  public readonly providerKey = ProviderEnum.KICK;

  public async refreshAppToken(): Promise<ProviderAppToken> {
    throw new Error('Method not implemented.');
  }

  public async request<T = Record<string, unknown>>(
    opts: AxiosRequestConfig,
    accessToken: string,
  ): Promise<AxiosResponse<T>> {
    return await this.http.axiosRef.request<T>({
      baseURL: `${APIUrl}/public/v1`,
      ...opts,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  public async refreshToken(refreshToken: string): Promise<ProviderRefreshToken> {
    const response = await this.http.axiosRef.post(
      `${OAuth2AuthorizationUrl}/oauth/token`,
      {
        grant_type: 'refresh_token',
        client_id: this.config.get('KICK_CLIENT_ID'),
        client_secret: this.config.get('KICK_CLIENT_SECRET'),
        refresh_token: refreshToken,
      },
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    const newExpiresAt = DateTime.utc().plus({ seconds: response.data.expires_in }).toJSDate();
    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: newExpiresAt,
    };
  }
}
