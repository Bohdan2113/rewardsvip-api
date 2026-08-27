import { ConfigService, CryptrService, PrismaService } from '@app/common';
import { SystemErrorCodes } from '@app/common/exception/error-domains';
import { OAuthErrorCodes } from '@app/common/exception/error-domains/oauth-errors.domain';
import { Prisma, ProviderEnum } from '@app/common/prisma/.generated/client';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import {
  ApiClient,
  ChatMessageDroppedError,
  ConfigError,
  HelixStream,
  HelixUser,
  StreamNotLiveError,
  UserNameResolvable,
} from '@twurple/api';
import { HttpStatusCodeError } from '@twurple/api-call';
import { RefreshingAuthProvider } from '@twurple/auth';
import _ from 'lodash';
import { DateTime } from 'luxon';
import { TwitchStrategy } from 'src/auth/strategies/twitch.strategy';

@Injectable()
export class ApiTwitchService implements OnModuleInit {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly tokenCryptr: CryptrService,
  ) {}

  private readonly logger = new Logger(ApiTwitchService.name);

  private readonly provider = new RefreshingAuthProvider({
    clientId: this.config.get('TWITCH_CLIENT_ID'),
    clientSecret: this.config.get('TWITCH_SECRET'),
  });

  private readonly client = new ApiClient({
    authProvider: this.provider,
    batchDelay: 1000,
  });

  async onModuleInit() {
    await this.provider.onRefresh(async (accountId, token) => {
      await this.prisma.$.oAuthToken.updateMany({
        where: { provider: ProviderEnum.TWITCH, accountId: accountId },
        data: {
          accessToken: await this.tokenCryptr.encrypt(token.accessToken),
          refreshToken: token.refreshToken ? await this.tokenCryptr.encrypt(token.refreshToken) : Prisma.skip,
          accessTokenExpiresAt: DateTime.now().plus({ seconds: token.expiresIn! }).toJSDate(),
        },
      });
    });

    await this.provider.onRefreshFailure(async (accountId, error) => {
      await this.logger.error(`Refresh token for ${accountId} failed:`, error.message);
    });
  }

  public async *channels(slugs: string[]): AsyncGenerator<[string[], HelixUser[]], void, unknown> {
    // FIXME: optimize to 100
    for (const chunk of _.chunk(slugs, 20)) {
      try {
        yield [chunk, await this.client.users.getUsersByNames(chunk)];
      } catch (error) {
        this.logger.error('Cannot fetch channels:', error);
        continue;
      }
    }
  }

  public async *livestreams(channels: UserNameResolvable[]): AsyncGenerator<HelixStream[], void, unknown> {
    // FIXME: optimize to 100
    for (const chunk of _.chunk(channels, 20)) {
      try {
        yield await this.client.streams.getStreamsByUserNames(chunk);
      } catch (error) {
        this.logger.error('Cannot fetch livestreams:', error);
        continue;
      }
    }
  }

  public async sendChatMessage(userId: string, tokenAccountId: string, content: string, replyId?: string) {
    const token = await this.prisma.$.oAuthToken.findFirst({
      where: { provider: ProviderEnum.TWITCH, userId: userId, isFaux: false },
      select: { updatedAt: true, accountId: true, accessToken: true, refreshToken: true, accessTokenExpiresAt: true },
    });

    if (!token) {
      throw new WsException({ code: OAuthErrorCodes.TOKEN_NOT_FOUND });
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenCryptr.decrypt(token.accessToken),
      this.tokenCryptr.decrypt(token.refreshToken),
    ]);

    await this.provider.addUser(
      token.accountId,
      {
        scope: TwitchStrategy.scope,

        accessToken,
        refreshToken,

        expiresIn: 2 * 60 * 60,
        obtainmentTimestamp: DateTime.fromJSDate(token.accessTokenExpiresAt!).minus({ hours: 2 }).toMillis(),
      },
      ['chat'],
    );

    return await this.client
      .asUser(token.accountId, async (ctx) => {
        await ctx.chat.sendChatMessage(tokenAccountId, content, { replyParentMessageId: replyId });
      })
      .catch((error: ConfigError | HttpStatusCodeError | ChatMessageDroppedError | StreamNotLiveError) => {
        throw new WsException({ ...error, code: SystemErrorCodes.AXIOS_ERROR });
      });
  }
}
