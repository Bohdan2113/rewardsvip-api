import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/common';
import { ChallengesSettingsService } from '../challenges-settings.service';
import { UpdateSettingsChainBody } from '../../dto/request/body/settings/update-settings-chain.body';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { CreateChallengeSettingsBody } from '../../dto/request/body/settings/create-settings-challenge.body';
import { ChallengeSettingSystemResponse } from '../../dto/response/system/challenge.settings.system.response';

@Injectable()
export class ChallengesAdminSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesSettingsService: ChallengesSettingsService,
  ) {}

  public async createChallengeSetting(challengeId: string, payload: CreateChallengeSettingsBody) {
    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId, challengeTemplate: { serviceType: WalletType.GENERAL } },
      select: ChallengeSettingSystemResponse.PrismaSelect(),
    });

    return this.challengesSettingsService.createChallengeSetting(challenge, payload);
  }

  public async updateChallengeSetting(challengeId: string, payload: UpdateSettingsChainBody) {
    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId, challengeTemplate: { serviceType: WalletType.GENERAL } },
      select: ChallengeSettingSystemResponse.PrismaSelect(),
    });

    return await this.challengesSettingsService.updateChallengeSetting(challenge, payload);
  }

  public async deleteChallengeSetting(challengeId: string) {
    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId, challengeTemplate: { serviceType: WalletType.GENERAL } },
      select: ChallengeSettingSystemResponse.PrismaSelect(),
    });

    return await this.challengesSettingsService.deleteChallengeSetting(challenge);
  }
}
