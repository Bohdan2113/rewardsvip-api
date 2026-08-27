import { HttpService } from '@nestjs/axios';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import { ConfigService, CryptrService, PrismaService } from '../../../../libs/common/src';
import { CasinoConnection } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CasinoProviderService } from '../../casinos.class';
import { PushWagerType, QueueName } from '../../casinos.enum';
import { LootboxLeaderboardResponse } from '../../dto/models/lootbox.models';
import { CasinosWagersCommonService } from '../common/wagers.common.service';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';

@Injectable()
export class LootboxCommonService implements CasinoProviderService {
  constructor(
    @InjectQueue(QueueName.CASINOS_QUEUE)
    private readonly queue: Queue<Pick<CasinoConnection, 'id'>, CasinoProviderEnum>,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
    private readonly tokenCryptr: CryptrService,
    private readonly casinosCommonService: CasinosWagersCommonService,
  ) {}

  private readonly logger = new Logger(LootboxCommonService.name);

  public async syncLeaderboard(casinoConnectionId: string): Promise<void> {
    const connection = await this.prisma.$.casinoConnection.findFirst({
      select: { id: true, userId: true, provider: true, apiToken: true },
      where: {
        id: casinoConnectionId,
        provider: { default: CasinoProviderEnum.LOOTBOX, isIntegrated: true },
      },
    });

    if (!connection) {
      await this.queue.removeJobScheduler(crypto.createHash('sha256').update(casinoConnectionId).digest('hex'));
      return this.logger.log('Casino connection not found:', casinoConnectionId);
    }

    const response = await this.httpService.axiosRef.get<LootboxLeaderboardResponse>(
      'https://api.lootbox.com/leaderboard',
      {
        adapter: 'fetch',
        responseType: 'json',
        headers: { Authorization: `Bearer ${await this.tokenCryptr.decrypt(connection.apiToken)}` },
        params: {
          start_timestamp: DateTime.now().minus({ years: 10 }).toUnixInteger(),
          end_timestamp: DateTime.now().plus({ years: 10 }).toUnixInteger(),
        },
      },
    );

    await this.casinosCommonService.pushUserWagers(
      PushWagerType.TOTAL,
      { creatorId: connection.userId, providerId: connection.provider.id },
      response.data.data.map((wager) => ({
        casinoUsername: String(wager.username),
        wagered: new Decimal(wager.totalWagered.toString()),
      })),
    );
  }
}
