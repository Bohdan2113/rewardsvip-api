import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { PrismaService } from '../../../libs/common/src';
import { WalletType } from '../../../libs/common/src/prisma/.generated/enums';
import { WalletSettingCreatorResponse } from '../dto/response/wallet-setting.creator.response';
import { WALLET_RESET_QUEUE, WALLET_RESET_QUEUE_ID } from './constants/worker.constants';
import { WorkerJobDataPayload } from './type/reset-worker.type';

@Injectable()
export class WalletWorkerService {
  constructor(
    @InjectQueue(WALLET_RESET_QUEUE)
    private readonly walletWorker: Queue,
    private readonly prisma: PrismaService,
  ) {}

  public async addQueueScheduler(
    creatorId: string,
    walletSetting: Pick<WalletSettingCreatorResponse, 'id' | 'task'>,
  ): Promise<void> {
    const store = await this.prisma.$.store.findFirstOrThrow({
      select: { id: true },
      where: { ownerId: creatorId, type: WalletType.STREAMER },
    });

    const workerPayload: WorkerJobDataPayload = {
      storeId: store.id,
      walletSettingId: walletSetting.id,
    };

    await this.walletWorker.upsertJobScheduler(
      WALLET_RESET_QUEUE_ID(creatorId, walletSetting.id),
      { pattern: CronExpression[walletSetting.task] },
      { data: workerPayload },
    );
  }

  public async deleteQueueScheduler(
    creatorId: string,
    walletSetting: Pick<WalletSettingCreatorResponse, 'id'>,
  ): Promise<boolean> {
    return await this.walletWorker.removeJobScheduler(WALLET_RESET_QUEUE_ID(creatorId, walletSetting.id));
  }
}
