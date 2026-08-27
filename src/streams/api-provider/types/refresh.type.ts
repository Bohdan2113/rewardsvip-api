import { AppTokens } from '@app/common/prisma/.generated/client';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';

export type ProviderRefreshToken = {
  accessToken: string;
  expiresIn: Date;
  refreshToken: string;
};

export type ProviderAppToken = Pick<AppTokens, 'accessToken' | 'tokenExpiresAt'>;

export type ProviderRefreshPayload = {
  refreshToken: string;
  accountId: string;
  provider: ProviderEnum;
};

export type PrismaOauth = {
  provider: ProviderEnum;
  accountId: string;
  accessToken: string;
  accessTokenExpiresAt: Date | null;
  refreshToken: string;
  refreshTokenExpiresAt: Date | null;
  userId: string;
};
