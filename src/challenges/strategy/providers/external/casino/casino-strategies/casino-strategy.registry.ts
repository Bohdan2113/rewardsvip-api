import { BadRequestException, Injectable } from '@nestjs/common';
import { ChallengeType } from '@app/common/prisma/.generated/enums';
import { CasinoStrategyContract } from './contract/casino.contract';

@Injectable()
export class ChallengeCasinoStrategyRegistry {
  private readonly strategies = new Map<string, CasinoStrategyContract<unknown, unknown>>();

  register(strategy: CasinoStrategyContract<unknown, unknown>) {
    this.strategies.set(strategy.type, strategy);
  }

  get(type: ChallengeType): CasinoStrategyContract<unknown, unknown> {
    const strategy = this.strategies.get(type);

    if (!strategy) {
      throw new BadRequestException({
        code: 'CHALLENGE_LOCAL_PROVIDER_NOT_FOUND',
        message: `No local strategy for type: ${type}`,
      });
    }

    return strategy;
  }
}
