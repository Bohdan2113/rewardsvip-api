import { Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { TwitchEventSub } from '../../api-provider/provider-api/twitch/types/events.type';
import { TwitchStrategyFactory } from './events/twitch-strategy.factory';
import { TwitchEventPayload } from './types/twitch.types';

@Injectable()
export class TwitchService {
  constructor(private readonly factory: TwitchStrategyFactory) {}

  @MurLock(10000, 'twitch-webhook-event', 'eventId')
  public async executeEvent<T extends TwitchEventSub>(eventType: T, eventId: string, payload: TwitchEventPayload[T]) {
    const strategy = this.factory.getStrategy(eventType);

    if (!strategy) {
      return;
    }

    return strategy.handle(payload);
  }
}
