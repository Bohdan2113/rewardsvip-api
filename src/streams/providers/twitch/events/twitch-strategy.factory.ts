import { Inject, Injectable } from '@nestjs/common';
import { AnyTwitchStrategy } from '../types/twitch.types';
import { TwitchEventSub } from '../../../api-provider/provider-api/twitch/types/events.type';

@Injectable()
export class TwitchStrategyFactory {
  constructor(@Inject('TWITCH_STRATEGIES') strategies: AnyTwitchStrategy[]) {
    for (const strategy of strategies) {
      this.map.set(strategy.eventType, strategy);
    }
  }

  private readonly map = new Map<TwitchEventSub, AnyTwitchStrategy>();

  getStrategy<T extends TwitchEventSub>(eventType: T) {
    const strategy = this.map.get(eventType);

    if (!strategy) {
      return null;
    }

    return strategy;
  }
}
