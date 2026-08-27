import { PrismaService, RateLimiterService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { Injectable, Logger } from '@nestjs/common';
import { ApiProviderManager } from '../../manager/api.manager';
import { IntegrationApiErrorType } from '../../types/error.type';
import { DiscordLimitGuilds, DiscordRateLimitGlobalKey } from './constants/discord.constants';
import { DiscordGuildsType } from './types/my-guilds.type';

@Injectable()
export class DiscordApiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly apiManager: ApiProviderManager,
    private readonly rateLimiter: RateLimiterService,
  ) {}

  private readonly provider = ProviderEnum.DISCORD;
  private readonly logger = new Logger(DiscordApiService.name);

  public async getAllOwnerGuilds(accountId: string): Promise<DiscordGuildsType[]> {
    const allOwned: DiscordGuildsType[] = [];
    let lastId: string | undefined;
    let hasMore = true;

    while (hasMore) {
      await this.rateLimiter.consumeClient(`${this.provider}:${accountId}`);
      await this.rateLimiter.consumeServer(DiscordRateLimitGlobalKey);

      const url = lastId
        ? `/users/@me/guilds?limit=${DiscordLimitGuilds}&after=${lastId}`
        : `/users/@me/guilds?limit=${DiscordLimitGuilds}`;

      try {
        const { data } = await this.apiManager.request<DiscordGuildsType[]>(this.provider, accountId, {
          url,
          method: 'GET',
        });

        allOwned.push(...data.filter((g) => g.owner));

        if (data.length < DiscordLimitGuilds) {
          hasMore = false;
        } else {
          lastId = data[data.length - 1].id;
        }
      } catch (err: unknown) {
        const errorBody = err as IntegrationApiErrorType;
        const error = JSON.parse(errorBody?.message);
        if (error?.status === 429) {
          await this.rateLimiter.blockServer(error.retry_after ?? 1, DiscordRateLimitGlobalKey);
          this.logger.warn(`Rate limit hit. Block server limiter for ${error.retry_after ?? 1}s`);
          continue;
        }
        throw err;
      }
    }

    return allOwned;
  }

  public async getAllGuildsIds(accountId: string): Promise<string[]> {
    const allGuildsIds: string[] = [];
    let lastId: string | undefined;
    let hasMore = true;

    while (hasMore) {
      await this.rateLimiter.consumeClient(`${this.provider}:${accountId}`);
      await this.rateLimiter.consumeServer(DiscordRateLimitGlobalKey);

      const url = lastId
        ? `/users/@me/guilds?limit=${DiscordLimitGuilds}&after=${lastId}`
        : `/users/@me/guilds?limit=${DiscordLimitGuilds}`;

      try {
        const { data } = await this.apiManager.request<DiscordGuildsType[]>(this.provider, accountId, {
          url,
          method: 'GET',
        });

        allGuildsIds.push(...data.map((g) => g.id));

        if (data.length < DiscordLimitGuilds) {
          hasMore = false;
        } else {
          lastId = data[data.length - 1].id;
        }
      } catch (err: unknown) {
        const errorBody = err as IntegrationApiErrorType;
        const error = JSON.parse(errorBody?.message);
        if (error?.status === 429) {
          await this.rateLimiter.blockServer(error.retry_after ?? 1, DiscordRateLimitGlobalKey);
          this.logger.warn(`Rate limit hit. Block server limiter for ${error.retry_after ?? 1}s`);
          continue;
        }
        throw err;
      }
    }

    return allGuildsIds;
  }
}
