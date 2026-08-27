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
import { MAX_SYNC_WAGER_RECORDS } from '../../casinos.consts';
import { PushWagerType, QueueName } from '../../casinos.enum';
import { RazedLeaderboardResponse, RazedReferral } from '../../dto/models/razed.models';
import { CasinosWagersCommonService } from '../common/wagers.common.service';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';

@Injectable()
export class RazedCommonService implements CasinoProviderService {
  constructor(
    @InjectQueue(QueueName.CASINOS_QUEUE)
    private readonly queue: Queue<Pick<CasinoConnection, 'id'>, CasinoProviderEnum>,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
    private readonly tokenCryptr: CryptrService,
    private readonly casinosCommonService: CasinosWagersCommonService,
  ) {}

  private readonly logger = new Logger(RazedCommonService.name);

  public async syncLeaderboard(casinoConnectionId: string): Promise<void> {
    const connection = await this.prisma.$.casinoConnection.findFirst({
      select: { id: true, userId: true, provider: true, apiToken: true, refferalCode: true },
      where: {
        id: casinoConnectionId,
        provider: { default: CasinoProviderEnum.RAZED, isIntegrated: true },
      },
    });

    if (!connection) {
      await this.queue.removeJobScheduler(crypto.createHash('sha256').update(casinoConnectionId).digest('hex'));
      return this.logger.log('Casino connection not found:', casinoConnectionId);
    }

    const wagers: RazedReferral[] = [];

    for (let page = 1; true; page++) {
      const response = await this.httpService.axiosRef.get<RazedLeaderboardResponse>(
        'https://api.razed.com/player/api/v1/referrals/leaderboard',
        {
          adapter: 'fetch',
          responseType: 'json',
          headers: { 'x-referral-key': await this.tokenCryptr.decrypt(connection.apiToken) },
          params: {
            page: page,
            referral_code: connection.refferalCode,
            from: DateTime.now().minus({ years: 10 }).toISO(),
            to: DateTime.now().minus({ years: 10 }).toISO(),
          },
        },
      );

      wagers.push(...response.data.data);

      if (wagers.length >= MAX_SYNC_WAGER_RECORDS) {
        this.logger.warn(
          `Razed sync hit the ${MAX_SYNC_WAGER_RECORDS}-record cap for connection ${connection.id}; truncating.`,
        );
        break;
      }

      if (page >= response.data.last_page) {
        break;
      }
    }

    await this.casinosCommonService.pushUserWagers(
      PushWagerType.TOTAL,
      { creatorId: connection.userId, providerId: connection.provider.id },
      wagers.map((wager) => ({
        casinoUsername: String(wager.username),
        wagered: new Decimal(wager.wagered),
      })),
    );
  }
}
