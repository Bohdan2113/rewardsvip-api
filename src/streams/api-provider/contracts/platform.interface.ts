import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { ProviderAppToken, ProviderRefreshToken } from '../types/refresh.type';

export interface ApiPlatformInterface {
  providerKey: ProviderEnum;
  refreshAppToken(): Promise<ProviderAppToken>;
  request<T = Record<string, unknown>>(opts: AxiosRequestConfig, accessToken: string): Promise<AxiosResponse<T>>;
  refreshToken(refreshToken: string): Promise<ProviderRefreshToken>;
}

export interface ApiPlatformWithApplication extends ApiPlatformInterface {}
