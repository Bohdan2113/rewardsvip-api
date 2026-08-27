import { Inject, Injectable } from '@nestjs/common';
import { AnyKickStrategy, KickEventType } from '../types/kick.types';

@Injectable()
export class KickStrategyFactory {
  constructor(@Inject('KICK_STRATEGIES') strategies: AnyKickStrategy[]) {
    for (const strategy of strategies) {
      this.map.set(strategy.eventType, strategy);
    }
  }

  private readonly map = new Map<KickEventType, AnyKickStrategy>();

  getStrategy<T extends KickEventType>(eventType: T) {
    const strategy = this.map.get(eventType);

    if (!strategy) {
      return null;
    }

    return strategy;
  }
}
