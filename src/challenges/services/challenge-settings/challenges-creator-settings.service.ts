import { PrismaService } from '@app/common';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateChallengeSettingsBody } from '../../dto/request/body/settings/create-settings-challenge.body';
import { UpdateSettingsChainBody } from '../../dto/request/body/settings/update-settings-chain.body';
import { ChallengeSettingSystemResponse } from '../../dto/response/system/challenge.settings.system.response';
import { ChallengesSettingsService } from '../challenges-settings.service';

@Injectable()
export class ChallengesCreatorSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesSettingsService: ChallengesSettingsService,
  ) {}

  public async createChallengeSetting(challengeId: string, user: Express.User, payload: CreateChallengeSettingsBody) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId, storeId: user.store.id, challengeTemplate: { serviceType: WalletType.STREAMER } },
      select: ChallengeSettingSystemResponse.PrismaSelect(),
    });

    return this.challengesSettingsService.createChallengeSetting(challenge, payload);
  }

  public async updateChallengeSetting(challengeId: string, user: Express.User, payload: UpdateSettingsChainBody) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId, storeId: user.store.id, challengeTemplate: { serviceType: WalletType.STREAMER } },
      select: ChallengeSettingSystemResponse.PrismaSelect(),
    });

    return await this.challengesSettingsService.updateChallengeSetting(challenge, payload);
  }

  public async deleteChallengeSetting(challengeId: string, user: Express.User) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const challenge = await this.prisma.$.storeChallenge.findUnique({
      where: { id: challengeId, storeId: user.store.id, challengeTemplate: { serviceType: WalletType.STREAMER } },
      select: ChallengeSettingSystemResponse.PrismaSelect(),
    });

    return await this.challengesSettingsService.deleteChallengeSetting(challenge);
  }
}
