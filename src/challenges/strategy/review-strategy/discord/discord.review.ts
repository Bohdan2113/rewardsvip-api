import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../../../dto/response/user-challenge-progress.response';
import { ReviewActionStrategy } from '../../contracts/review-action.contract';
import { ReviewProviderStrategy } from '../../contracts/review-provider.contract';
import { DiscordSubscribeAutoReview } from './review-actions/subscribe-review.action';

@Injectable()
export class DiscordReviewStrategy implements ReviewProviderStrategy {
  private readonly actions = new Map<string, ReviewActionStrategy>();

  constructor(private readonly discordSubscribeAutoReview: DiscordSubscribeAutoReview) {
    this.actions.set(discordSubscribeAutoReview.type, this.discordSubscribeAutoReview);
  }

  public readonly provider: ProviderEnum = ProviderEnum.DISCORD;

  public async execute(
    user: Express.User,
    progress: UserChallengeSystemProgressResponse,
  ): Promise<UserChallengeProgressResponse> {
    const challengeType = progress.storeChallenge.challengeTemplate.type;
    const action = this.actions.get(challengeType);

    if (!action) {
      throw new BadRequestException({
        code: 'CHALLENGE_ACTION_NOT_FOUND',
        message: `${this.provider}:${challengeType}`,
      });
    }

    return await action.execute(user, progress);
  }
}
