import { ChallengeStatus, ChallengeType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../../libs/common/src';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../../../dto/response/user-challenge-progress.response';
import { ChallengesExternalService } from '../../../../services/challenges-external.service';
import { ReviewActionStrategy } from '../../../../strategy/contracts/review-action.contract';

@Injectable()
export class DiscordSubscribeAutoReview implements ReviewActionStrategy {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesExternalService: ChallengesExternalService,
  ) {}

  public readonly type: ChallengeType = ChallengeType.SUBSCRIBE;
  public readonly provider: ProviderEnum = ProviderEnum.DISCORD;

  public async execute(
    user: Express.User,
    progress: UserChallengeSystemProgressResponse,
  ): Promise<UserChallengeProgressResponse> {
    const guildIds = await this.challengesExternalService.getAllDiscordGuildIds(user);

    if (!guildIds.length || !guildIds.includes(progress.storeChallenge.target!)) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_COMPLETED' });
    }

    return await this.prisma.$.userChallengeProgress.update({
      where: { id: progress.id },
      data: { status: ChallengeStatus.CAN_REWARD },
      select: UserChallengeProgressResponse.prismaSelect(),
    });
  }
}
