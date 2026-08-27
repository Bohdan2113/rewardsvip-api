import { PrismaService } from '@app/common';
import { Cacheable, CacheNamespace } from '@app/common/cache';
import { CacheTTL } from '@app/common/cache/enums/cache-ttl.enum';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DiscordApiService } from 'src/streams/api-provider/provider-api/discord/discord.api';

@Injectable()
export class ChallengesExternalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly apiDiscord: DiscordApiService,
  ) {}

  @Cacheable<Express.User>((arg) => `discord-owner:${arg.id}`, {
    namespace: CacheNamespace.integrations,
    ttl: CacheTTL.FIVE_MINUTES,
  })
  public async getOwnDiscordGuild(userId: string) {
    const provider = await this.prisma.$.oAuthToken.findFirst({
      select: { accountId: true },
      where: { userId: userId, provider: ProviderEnum.DISCORD },
    });

    if (!provider) {
      throw new BadRequestException({ code: 'INTEGRATION_DISCORD_NOT_CONNECTED' });
    }

    return await this.apiDiscord.getAllOwnerGuilds(provider.accountId);
  }

  @Cacheable<Express.User>((arg) => `discord-all:${arg.id}`, {
    namespace: CacheNamespace.integrations,
    ttl: CacheTTL.FIVE_MINUTES,
  })
  public async getAllDiscordGuildIds(user: Express.User): Promise<string[]> {
    const provider = await this.prisma.$.oAuthToken.findFirst({
      select: { accountId: true },
      where: { userId: user.id, provider: ProviderEnum.DISCORD },
    });

    if (!provider) {
      throw new BadRequestException({ code: 'INTEGRATION_DISCORD_NOT_CONNECTED' });
    }

    return await this.apiDiscord.getAllGuildsIds(provider.accountId);
  }
}
