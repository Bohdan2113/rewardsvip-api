import { Injectable } from '@nestjs/common';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { ReviewProviderStrategy } from '../contracts/review-provider.contract';

@Injectable()
export class ChallengeReviewStrategyRegistry {
  private readonly strategies = new Map<string, ReviewProviderStrategy>();

  register(strategy: ReviewProviderStrategy) {
    this.strategies.set(strategy.provider, strategy);
  }

  get(provider: ProviderEnum): ReviewProviderStrategy {
    const strategy = this.strategies.get(provider);

    if (!strategy) {
      throw new Error(`No strategy for provider: ${provider}`);
    }

    return strategy;
  }
}
