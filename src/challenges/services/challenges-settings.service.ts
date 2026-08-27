import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '@app/common';
import { UpdateSettingsChainBody } from '../dto/request/body/settings/update-settings-chain.body';
import { StoreChallengeStatus } from '@app/common/prisma/.generated/enums';
import { CreateChallengeSettingsBody } from '../dto/request/body/settings/create-settings-challenge.body';
import { ChallengeSettingsResponse } from '../dto/response/settings/challenge-settings.response';
import { CreateSettingsChainBody } from '../dto/request/body/settings/create-settings-chain.body';
import { ChainSettingsResponse } from '../dto/response/settings/chain-settings.response';
import { ChallengeChainSettingSystemResponse } from '../dto/response/system/challenge.chain.settings.system.response';
import { ChallengeSettingSystemResponse } from '../dto/response/system/challenge.settings.system.response';

@Injectable()
export class ChallengesSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  public async createChallengeSetting(
    challenge: ChallengeSettingSystemResponse | null,
    payload: CreateChallengeSettingsBody,
  ) {
    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (challenge.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    if (challenge.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_EXIST' });
    }

    return await this.prisma.$.challengeSettings.create({
      data: { ...payload, challengeId: challenge.id },
      select: ChallengeSettingsResponse.prismaSelect(),
    });
  }

  public async updateChallengeSetting(
    challenge: ChallengeSettingSystemResponse | null,
    payload: UpdateSettingsChainBody,
  ) {
    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (!challenge.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_NOT_FOUND' });
    }

    return await this.prisma.$.challengeSettings.update({
      where: { id: challenge.settings.id },
      data: { ...payload, challengeId: challenge.id },
      select: ChallengeSettingsResponse.prismaSelect(),
    });
  }

  public async deleteChallengeSetting(challenge: ChallengeSettingSystemResponse | null) {
    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (challenge.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    if (!challenge.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_NOT_FOUND' });
    }

    return await this.prisma.$.challengeSettings.delete({
      where: { id: challenge.settings.id },
      select: ChallengeSettingsResponse.prismaSelect(),
    });
  }

  public async createChainSetting(chain: ChallengeChainSettingSystemResponse | null, payload: CreateSettingsChainBody) {
    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (chain.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_EXIST' });
    }

    if (chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_IS_ACTIVE' });
    }

    return await this.prisma.$.challengeSettings.create({
      data: { ...payload, chainId: chain.id },
      select: ChainSettingsResponse.prismaSelect(),
    });
  }

  public async updateChainSetting(chain: ChallengeChainSettingSystemResponse | null, payload: UpdateSettingsChainBody) {
    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (!chain.settings) {
      throw new BadRequestException({ code: 'CHALLENGES_SETTINGS_NOT_FOUND' });
    }

    return await this.prisma.$.challengeSettings.update({
      where: { id: chain.settings.id },
      data: { ...payload, chainId: chain.id },
      select: ChainSettingsResponse.prismaSelect(),
    });
  }

  public async deleteChainSetting(chain: ChallengeChainSettingSystemResponse | null) {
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
