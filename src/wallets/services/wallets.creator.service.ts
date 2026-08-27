import { PrismaService } from '@app/common';
import { Prisma, WalletType } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSettingJobBody } from '../dto/requests/body/create-setting-job.body';
import { UpdateSettingJobBody } from '../dto/requests/body/update-setting-job.body';
import { WalletSettingCreatorResponse } from '../dto/response/wallet-setting.creator.response';
import { WalletWorkerService } from '../worker/wallet-worker.service';

@Injectable()
export class WalletsCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletWorkerService: WalletWorkerService,
  ) {}

  public async createWalletSetting(creatorId: string, payload: CreateSettingJobBody) {
    const existingWalletSetting = await this.prisma.$.walletCreatorSettings.findFirst({
      where: { store: { ownerId: creatorId, type: WalletType.STREAMER } },
    });

    if (existingWalletSetting) {
      throw new BadRequestException({ code: 'WALLET_SETTING_EXIST' });
    }

    const walletSetting = await this.prisma.$.walletCreatorSettings.create({
      data: { ...payload, store: { connect: { ownerId: creatorId, type: WalletType.STREAMER } } },
      select: WalletSettingCreatorResponse.prismaSelect(),
    });

    await this.walletWorkerService.addQueueScheduler(creatorId, walletSetting);

    return walletSetting;
  }

  public async getAllWalletSettings(creatorId: string) {
    return await this.prisma.$.walletCreatorSettings.findFirst({
      where: { store: { ownerId: creatorId, type: WalletType.STREAMER } },
      select: WalletSettingCreatorResponse.prismaSelect(),
    });
  }

  public async updateWalletSetting(creatorId: string, settingId: string, payload: UpdateSettingJobBody) {
    const walletSetting = await this.prisma.$.walletCreatorSettings.findFirst({
      where: { id: settingId, store: { ownerId: creatorId, type: WalletType.STREAMER } },
    });

    if (!walletSetting) {
      throw new BadRequestException({ code: 'WALLET_SETTING_NOT_FOUND' });
    }

    await this.walletWorkerService.deleteQueueScheduler(creatorId, walletSetting);

    const updatedWalletSetting = await this.prisma.$.walletCreatorSettings.update({
      where: { id: walletSetting.id },
      data: { task: payload.task ?? Prisma.skip },
      select: WalletSettingCreatorResponse.prismaSelect(),
    });

    await this.walletWorkerService.addQueueScheduler(creatorId, updatedWalletSetting);

    return updatedWalletSetting;
  }

  public async deleteWalletSetting(creatorId: string, settingId: string) {
    const walletSetting = await this.prisma.$.walletCreatorSettings.findFirst({
      where: { id: settingId, store: { ownerId: creatorId, type: WalletType.STREAMER } },
    });

    if (!walletSetting) {
      throw new BadRequestException({ code: 'WALLET_SETTING_NOT_FOUND' });
    }

    await this.walletWorkerService.deleteQueueScheduler(creatorId, walletSetting);

    return await this.prisma.$.walletCreatorSettings.delete({
      where: { id: walletSetting.id },
      select: WalletSettingCreatorResponse.prismaSelect(),
    });
  }
}
