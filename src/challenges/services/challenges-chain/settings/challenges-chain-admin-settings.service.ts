import { PrismaService } from '@app/common';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { CreateSettingsChainBody } from '../../../dto/request/body/settings/create-settings-chain.body';
import { UpdateSettingsChainBody } from '../../../dto/request/body/settings/update-settings-chain.body';
import { ChallengeChainSettingSystemResponse } from '../../../dto/response/system/challenge.chain.settings.system.response';
import { ChallengesSettingsService } from '../../challenges-settings.service';

@Injectable()
export class ChallengesChainAdminSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesSettingsService: ChallengesSettingsService,
  ) {}

  public async createChainSetting(chainId: string, payload: CreateSettingsChainBody) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, type: WalletType.GENERAL },
      select: ChallengeChainSettingSystemResponse.prismaSelect(),
    });

    return await this.challengesSettingsService.createChainSetting(chain, payload);
  }

  public async updateChainSetting(chainId: string, payload: UpdateSettingsChainBody) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, type: WalletType.GENERAL },
      select: ChallengeChainSettingSystemResponse.prismaSelect(),
    });

    return await this.challengesSettingsService.updateChainSetting(chain, payload);
  }

  public async deleteChainSetting(chainId: string) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, type: WalletType.GENERAL },
      select: ChallengeChainSettingSystemResponse.prismaSelect(),
    });

    return await this.challengesSettingsService.deleteChainSetting(chain);
  }
}
