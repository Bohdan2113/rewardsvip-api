import { BadRequestException, Injectable } from '@nestjs/common';
import { CasinoProviderSystemResponse } from '../../casinos/dto/responses/casino-provider.system.response';
import { StrategyProvider } from './const/strategy.provider.const';
import { ProviderStrategy } from './contracts/provider.contract';

@Injectable()
export class ChallengeStrategyRegistry {
  private readonly strategies = new Map<string, ProviderStrategy<unknown, unknown>>();

  register(strategy: ProviderStrategy<unknown, unknown>) {
    this.strategies.set(strategy.provider, strategy);
  }

  get(provider: string, casinoProvider: CasinoProviderSystemResponse | null): ProviderStrategy<unknown, unknown> {
    const strategyProviderName = casinoProvider ? StrategyProvider.CASINO : provider;

    const strategy = this.strategies.get(strategyProviderName);

    if (!strategy) {
      throw new BadRequestException({
        code: 'CHALLENGE_PROVIDER_NOT_FOUND',
        message: `No strategy for provider: ${provider}`,
      });
    }

    return strategy;
  }
}
