import { ConfigService, CryptrService, PrismaService } from '@app/common';
import { SystemErrorCodes } from '@app/common/exception/error-domains';
import { OAuthErrorCodes } from '@app/common/exception/error-domains/oauth-errors.domain';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable, Logger } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import axios, { AxiosError } from 'axios';
import { Impit, ImpitResponse } from 'impit';
import { Livestream } from 'kick-api-types/payloads';
import {
  APIBasePath,
  APIUrl,
  OAuth2AuthorizationUrl,
  RESTError,
  RESTGetChannelsQuery,
  RESTGetLivestreamsResult,
  RESTPostChatMessageResult,
  RESTPostOAuth2AccessTokenResult,
  RESTPostOAuth2RefreshTokenResult,
  RESTResult,
  Routes,
} from 'kick-api-types/rest';
import _ from 'lodash';
import { DateTime } from 'luxon';
import { MurLock } from 'murlock';
import qs from 'qs';
import { KickChannelMetadata, KickChannelResponse } from 'src/live-streams/live-streams.type';
import UserAgent from 'user-agents';

class KickApiRequestError extends Error {
  public constructor(operation: string, error: AxiosError<RESTError>) {
    const status = error.response?.status ?? 'NO_RESPONSE';
    const providerMessage = error.response?.data?.message ?? error.response?.data?.data ?? error.message;

    super(`${operation} failed (status=${status}, code=${error.code ?? 'UNKNOWN'}): ${providerMessage}`);
    this.name = KickApiRequestError.name;
  }
}

@Injectable()
export class ApiKickService {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly tokenCryptr: CryptrService,
  ) {}

  private readonly logger = new Logger(ApiKickService.name);

  private static readonly tokenRefreshBufferSeconds = 120;
  private static readonly metadataBatchSize = 10;
  private static readonly metadataMaxSlugs = 50;

  private readonly impit = new Impit({
    browser: 'chrome',
    ignoreTlsErrors: true,
  });

  private readonly client = axios.create({
    ...this.config.getAxiosOptions(),
    baseURL: new URL(APIBasePath, APIUrl).toString(),
    paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
  });

  private async getStoredAppAccessToken() {
    const token = await this.prisma.$.appTokens.findUnique({
      select: { accessToken: true, tokenExpiresAt: true },
      where: { provider: ProviderEnum.KICK },
    });

    if (!token) {
      return null;
    }

    const refreshAt = DateTime.fromJSDate(token.tokenExpiresAt)
      .minus({ seconds: ApiKickService.tokenRefreshBufferSeconds })
      .toMillis();

    if (refreshAt <= DateTime.now().toMillis()) {
      return null;
    }

    return await this.tokenCryptr.decrypt(token.accessToken);
  }

  private async getAppAccessToken() {
    return (await this.getStoredAppAccessToken()) ?? (await this.refreshAppAccessToken());
  }

  @MurLock(35000, 'kick-refresh-app-tokens')
  private async refreshAppAccessToken() {
    const existingToken = await this.getStoredAppAccessToken();

    if (existingToken) {
      return existingToken;
    }

    const credential = await this.client
      .postForm<RESTPostOAuth2AccessTokenResult>(new URL(Routes.OAuthToken(), OAuth2AuthorizationUrl).toString(), {
        grant_type: 'client_credentials',
        client_id: this.config.get('KICK_CLIENT_ID'),
        client_secret: this.config.get('KICK_CLIENT_SECRET'),
      })
      .catch((error: AxiosError<RESTError>) => {
        throw new KickApiRequestError('Kick app token refresh', error);
      });

    const accessToken = await this.tokenCryptr.encrypt(credential.data.access_token);
    const tokenExpiresAt = DateTime.now().plus({ seconds: credential.data.expires_in }).toJSDate();

    await this.prisma.$.appTokens.upsert({
      select: { provider: true },
      where: { provider: ProviderEnum.KICK },
      create: {
        provider: ProviderEnum.KICK,
        accessToken,
        tokenExpiresAt,
      },
      update: {
        accessToken,
        tokenExpiresAt,
      },
    });

    return credential.data.access_token;
  }

  @MurLock(10000, 'kick-refresh-user-tokens', 'userId')
  public async refreshUserAccessTokens(userId: string) {
    const token = await this.prisma.$.oAuthToken.findFirst({
      select: { provider: true, userId: true, refreshToken: true },
      where: { provider: ProviderEnum.KICK, userId: userId, isFaux: false },
    });

    if (!token) {
      throw new WsException({ code: OAuthErrorCodes.TOKEN_NOT_FOUND });
    }

    const decryptedRefreshToken = await this.tokenCryptr.decrypt(token.refreshToken);

    const response = await this.client
      .postForm<RESTPostOAuth2RefreshTokenResult>(new URL(Routes.OAuthRefresh(), OAuth2AuthorizationUrl).toString(), {
        grant_type: 'refresh_token',
        refresh_token: decryptedRefreshToken,
        client_id: this.config.get('KICK_CLIENT_ID'),
        client_secret: this.config.get('KICK_CLIENT_SECRET'),
      })
      .catch((error: AxiosError<RESTError>) => {
        throw new WsException({ ...error.response?.data, code: SystemErrorCodes.AXIOS_ERROR });
      });

    const [accessToken, refreshToken] = await Promise.all([
      this.tokenCryptr.encrypt(response.data.access_token),
      this.tokenCryptr.encrypt(response.data.refresh_token),
    ]);

    await this.prisma.$.oAuthToken.updateMany({
      where: { provider: token.provider, userId: token.userId },
      data: {
        accessToken,
        refreshToken,
        accessTokenExpiresAt: DateTime.now().plus({ seconds: response.data.expires_in }).toJSDate(),
      },
    });

    return response.data.access_token;
  }

  public async *channels(slugs: string[]): AsyncGenerator<[string[], KickChannelResponse[]], void, unknown> {
    const accessToken = await this.getAppAccessToken();

    for (const chunk of slugs.length ? _.chunk(slugs, 50) : []) {
      try {
        const channels = await this.client.get<RESTResult<KickChannelResponse[]>>(Routes.Channels(), {
          headers: { Origin: 'https://kick.com', Authorization: `Bearer ${accessToken}` },
          params: { slug: chunk } satisfies RESTGetChannelsQuery,
        });

        yield [chunk, channels.data.data];
      } catch (error) {
        this.logger.error('Cannot fetch channels:', error);
        continue;
      }
    }
  }

  public async *livestreams(channels: number[]): AsyncGenerator<Livestream[], void, unknown> {
    const accessToken = await this.getAppAccessToken();

    for (const chunk of channels.length ? _.chunk(channels, 50) : []) {
      try {
        const livestreams = await this.client.get<RESTGetLivestreamsResult>('/livestreams', {
          headers: { Origin: 'https://kick.com', Authorization: `Bearer ${accessToken}` },
          params: { broadcaster_user_id: chunk, limit: 50 },
        });

        yield livestreams.data.data;
      } catch (error) {
        this.logger.error('Cannot fetch livestreams:', error);
        continue;
      }
    }
  }

  public async *metadata(slugs: string[]): AsyncGenerator<KickChannelMetadata, void, unknown> {
    const boundedSlugs = Array.isArray(slugs) ? slugs.slice(0, ApiKickService.metadataMaxSlugs) : [];

    for (let offset = 0; offset < ApiKickService.metadataMaxSlugs; offset += ApiKickService.metadataBatchSize) {
      const chunk = boundedSlugs
        .slice(offset, offset + ApiKickService.metadataBatchSize)
        .filter((slug): slug is string => typeof slug === 'string' && !!slug);

      if (!chunk.length) {
        break;
      }

      const metadatas = chunk.map(async (slug) => {
        try {
          return await this.impit.fetch(`https://kick.com/api/v2/channels/${slug}`, {
            method: 'GET',
            headers: { Origin: 'https://kick.com', 'User-Agent': new UserAgent().toString() },
          });
        } catch (error) {
          return this.logger.error('Cannot fetch metadata:', error);
        }
      });

      for (const metadata of await Promise.all(metadatas)) {
        if (metadata instanceof ImpitResponse && metadata.ok) {
          yield await metadata.json();
        }
      }
    }
  }

  public async sendChatMessage(userId: string, tokenAccountId: string, content: string, replyId?: string) {
    const accessToken = await this.refreshUserAccessTokens(userId);

    await this.client
      .post<RESTPostChatMessageResult>(
        Routes.Chat(),
        { type: 'user', content: content, reply_to_message_id: replyId, broadcaster_user_id: Number(tokenAccountId) },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
      .catch((error: AxiosError<RESTError>) => {
        throw new WsException({ ...error.response?.data, code: SystemErrorCodes.AXIOS_ERROR });
      });
  }
}
