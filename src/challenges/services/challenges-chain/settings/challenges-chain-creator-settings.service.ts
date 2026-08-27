import { PrismaService } from '@app/common';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSettingsChainBody } from '../../../dto/request/body/settings/create-settings-chain.body';
import { UpdateSettingsChainBody } from '../../../dto/request/body/settings/update-settings-chain.body';
import { ChainSettingsResponse } from '../../../dto/response/settings/chain-settings.response';

@Injectable()
export class ChallengesChainCreatorSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  public async createChainSetting(chainId: string, user: Express.User, payload: CreateSettingsChainBody) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, type: WalletType.STREAMER, storeId: user.store.id },
      select: { id: true, status: true, settings: true },
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (chain.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_EXIST' });
    }

    return await this.prisma.$.challengeSettings.create({
      data: { ...payload, chainId: chainId },
      select: ChainSettingsResponse.prismaSelect(),
    });
  }

  public async updateChainSetting(chainId: string, user: Express.User, payload: UpdateSettingsChainBody) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, type: WalletType.STREAMER, storeId: user.store.id },
      select: { id: true, status: true, settings: true },
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (!chain.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_NOT_FOUND' });
    }

    return await this.prisma.$.challengeSettings.update({
      where: { id: chain.settings.id },
      data: { ...payload, chainId: chainId },
      select: ChainSettingsResponse.prismaSelect(),
    });
  }

  public async deleteChainSetting(chainId: string, user: Express.User) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, type: WalletType.STREAMER, storeId: user.store.id },
      select: { id: true, status: true, settings: true },
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (!chain.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_NOT_FOUND' });
    }

    return await this.prisma.$.challengeSettings.delete({
      where: { id: chain.settings.id },
      select: ChainSettingsResponse.prismaSelect(),
    });
  }
}
