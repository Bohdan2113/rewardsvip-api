import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { MurLock } from 'murlock';
import { ConfigService, CryptrService, PrismaService } from '../../../../libs/common/src';
import { CasinoConnection, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { QueueName } from '../../casinos.enum';
import { ToggleCasinoConnectionCreatorBody } from '../../dto/requests/body/toggle/toggle-casino-connection.creator.body';
import { CasinoConnectionCreatorResponse } from '../../dto/responses/casino-connection.creator.response';
import { CasinoConnectExecuteService } from '../connect.execute.service';

@Injectable()
export class CasinosConnectionsCreatorService {
  constructor(
    @InjectQueue(QueueName.CASINOS_QUEUE)
    private readonly queue: Queue<Pick<CasinoConnection, 'id'>, string>,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly tokenCryptr: CryptrService,
    private readonly casinoConnectExecuteService: CasinoConnectExecuteService,
  ) {}

  public async getProviderViaEnum(provider: string) {
    return await this.prisma.$.casinoProvider.findFirstOrThrow({
      select: { id: true },
      where: { isDisabled: false, default: provider },
    });
  }

  @MurLock(5000, 'casino-connection', 'creatorId', 'providerId')
  public async connect(
    creatorId: string,
    providerId: string,
    body: Pick<Prisma.CasinoConnectionUncheckedCreateInput, 'apiUid' | 'apiToken' | 'refferalCode'>,
  ): Promise<CasinoConnectionCreatorResponse> {
    const existConnection = await this.prisma.$.casinoConnection.findFirst({
      select: { id: true },
      where: { providerId: providerId, refferalCode: body.refferalCode },
    });

    if (existConnection) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_CONNECTION_CONNECTED_TO_ANOTHER_ACCOUNT' });
    }

    const connection = await this.prisma.$.casinoConnection.upsert({
      select: CasinoConnectionCreatorResponse.prismaSelect(),
      where: { providerId_userId: { userId: creatorId, providerId: providerId } },
      update: {
        isFaux: false,
        userId: creatorId,
        providerId: providerId,
        refferalCode: body.refferalCode,

        apiToken: await this.tokenCryptr.encrypt(body.apiToken),
        apiUid: body.apiUid ? await this.tokenCryptr.encrypt(body.apiToken) : null,
      },
      create: {
        isFaux: false,
        userId: creatorId,
        providerId: providerId,
        refferalCode: body.refferalCode,

        apiToken: await this.tokenCryptr.encrypt(body.apiToken),
        apiUid: body.apiUid ? await this.tokenCryptr.encrypt(body.apiToken) : null,
      },
    });

    if (connection.provider.default) {
      // try {
      //   await this.casinoConnectExecuteService.connectionExecute(connection.provider.default, connection.id);
      // } catch (e) {
      //   await this.prisma.$.casinoConnection.delete({ select: { id: true }, where: { id: connection.id } });
      //   throw new BadRequestException({ code: 'CASINO_PROVIDER_INVALID_API_TOKEN' });
      // }

      await this.queue.upsertJobScheduler(
        crypto.createHash('sha256').update(connection.id).digest('hex'),
        { pattern: CronExpression.EVERY_10_MINUTES, immediately: true },
        { name: connection.provider.default, data: connection },
      );
    }

    return connection;
  }

  @MurLock(5000, 'casino-connection-toggle', 'creatorId', 'providerId')
  public async toggleCasinoConnection(
    creatorId: string,
    providerId: string,
    body: ToggleCasinoConnectionCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    const provider = await this.prisma.$.casinoProvider.findFirst({
      select: { id: true, default: true },
      where: { id: providerId, isIntegrated: false, isDisabled: false },
    });

    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }

    if (!body.isEnabled) {
      const existing = await this.prisma.$.casinoConnection.findFirst({
        where: { providerId, userId: creatorId },
        select: { id: true },
      });

      if (!existing) {
        throw new BadRequestException({ code: 'CASINO_PROVIDER_CONNECTION_NOT_FOUND' });
      }

      return await this.prisma.$.casinoConnection.delete({
        select: CasinoConnectionCreatorResponse.prismaSelect(),
        where: { id: existing.id },
      });
    }

    return await this.prisma.$.casinoConnection.upsert({
      select: CasinoConnectionCreatorResponse.prismaSelect(),
      where: { providerId_userId: { providerId, userId: creatorId } },
      create: { providerId, userId: creatorId, refferalCode: body.refferalCode, apiToken: crypto.randomUUID() },
      update: { providerId, userId: creatorId, refferalCode: body.refferalCode, apiToken: crypto.randomUUID() },
    });
  }
}
