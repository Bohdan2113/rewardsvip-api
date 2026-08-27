import { BadRequestException, Injectable } from '@nestjs/common';
import { ChallengeType } from '@app/common/prisma/.generated/enums';
import { LocalStrategyContract } from './contract/local.contract';

@Injectable()
export class ChallengeLocalStrategyRegistry {
  private readonly strategies = new Map<string, LocalStrategyContract<unknown, unknown>>();

  register(strategy: LocalStrategyContract<unknown, unknown>) {
    this.strategies.set(strategy.type, strategy);
  }

  get(type: ChallengeType): LocalStrategyContract<unknown, unknown> {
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
