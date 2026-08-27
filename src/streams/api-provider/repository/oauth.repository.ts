import { CryptrService, PrismaService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ProviderAppToken, ProviderRefreshPayload, ProviderRefreshToken } from '../types/refresh.type';

@Injectable()
export class OauthApiRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenCryptr: CryptrService,
  ) {}

  private readonly logger = new Logger(OauthApiRepository.name);

  public async getAppToken(provider: ProviderEnum) {
    try {
      const token = await this.prisma.$.appTokens.findUnique({
        where: { provider: provider },
      });

      if (!token) {
        return null;
      }

      return {
        ...token,
        accessToken: await this.tokenCryptr.decrypt(token.accessToken),
      };
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException({ code: 'SYSTEM_DB_ERROR' });
    }
  }

  public async upsertAppToken(provider: ProviderEnum, payload: ProviderAppToken) {
    const accessToken = await this.tokenCryptr.encrypt(payload.accessToken);

    await this.prisma.$.appTokens.upsert({
      select: { provider: true },
      where: { provider: provider },
      create: {
        provider: provider,
        accessToken,
        tokenExpiresAt: payload.tokenExpiresAt,
        rateLimit: 0,
        rateSpent: 0,
      },
      update: {
        accessToken,
        tokenExpiresAt: payload.tokenExpiresAt,
      },
    });
  }

  public async getAccountTokens(accountId: string, provider: ProviderEnum) {
    try {
      const token = await this.prisma.$.oAuthToken.findUnique({
        where: { provider_accountId: { provider: provider, accountId: accountId } },
      });

      if (!token) {
        return null;
      }

      return {
        ...token,
        accessToken: await this.tokenCryptr.decrypt(token.accessToken),
        refreshToken: await this.tokenCryptr.decrypt(token.refreshToken),
      };
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException({ code: 'SYSTEM_DB_ERROR' });
    }
  }

  public async updateNewTokens(tokenData: ProviderRefreshPayload, payload: ProviderRefreshToken) {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenCryptr.encrypt(payload.accessToken),
      this.tokenCryptr.encrypt(payload.refreshToken),
    ]);

    await this.prisma.$.oAuthToken.update({
      where: { provider_accountId: { accountId: tokenData.accountId, provider: tokenData.provider } },
      data: {
        accessToken,
        refreshToken,
        accessTokenExpiresAt: payload.expiresIn,
      },
    });
  }
}
