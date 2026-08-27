import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { HttpService } from '@nestjs/axios';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { ConfigService, CryptrService, PrismaService } from '../../../../libs/common/src';
import { CasinoConnection } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderService } from '../../casinos.class';
import { MAX_SYNC_WAGER_RECORDS } from '../../casinos.consts';
import { PushWagerType, QueueName } from '../../casinos.enum';
import { CsgoEmpireRefferal, StakeReferralsResponse } from '../../dto/models/csgoempire.models';
import { CasinosWagersCommonService } from '../common/wagers.common.service';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';

@Injectable()
export class CsgoEmpireCommonService implements CasinoProviderService {
  constructor(
    @InjectQueue(QueueName.CASINOS_QUEUE)
    private readonly queue: Queue<Pick<CasinoConnection, 'id'>, CasinoProviderEnum>,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
    private readonly tokenCryptr: CryptrService,
    private readonly casinosCommonService: CasinosWagersCommonService,
  ) {}

  private readonly logger = new Logger(CsgoEmpireCommonService.name);

  public async syncLeaderboard(casinoConnectionId: string): Promise<void> {
    const connection = await this.prisma.$.casinoConnection.findFirst({
      select: { id: true, userId: true, provider: true, apiToken: true },
      where: {
        id: casinoConnectionId,
        provider: { default: CasinoProviderEnum.CSGOEMPIRE, isIntegrated: true },
      },
    });

    if (!connection) {
      await this.queue.removeJobScheduler(crypto.createHash('sha256').update(casinoConnectionId).digest('hex'));
      return this.logger.log('Casino connection not found:', casinoConnectionId);
    }

    const wagers: CsgoEmpireRefferal[] = [];

    for (let page = 0; true; page++) {
      const response = await this.httpService.axiosRef.get<StakeReferralsResponse>(
        'https://csgoempire.com/api/v2/referrals/referred-users',
        {
          adapter: 'fetch',
          responseType: 'json',
          withCredentials: false,
          params: { page: page + 1, per_page: 100 },
          headers: {
            Cookie: `csgoempire=${await this.tokenCryptr.decrypt(connection.apiToken)};`,
            Referrer: 'https://csgoempire.com/referrals/dashboard',
          },
        },
      );

      wagers.push(...response.data.data);

      if (wagers.length >= MAX_SYNC_WAGER_RECORDS) {
        this.logger.warn(
          `CSGOEmpire sync hit the ${MAX_SYNC_WAGER_RECORDS}-record cap for connection ${connection.id}; truncating.`,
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
        casinoUsername: String(wager.name),
        wagered: new Decimal(wager.total_wagered),
      })),
    );
  }
}
