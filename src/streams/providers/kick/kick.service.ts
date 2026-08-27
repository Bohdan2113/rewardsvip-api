import { Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { KickStrategyFactory } from './events/kick-strategy.factory';
import { KickEventPayload, KickEventType } from './types/kick.types';

@Injectable()
export class KickService {
  constructor(private readonly factory: KickStrategyFactory) {}

  @MurLock(10000, 'kick-webhook-event', 'eventId')
  public async executeEvent<T extends KickEventType>(eventType: T, eventId: string, payload: KickEventPayload[T]) {
    const strategy = this.factory.getStrategy(eventType);

    if (!strategy) {
      return;
    }

    return strategy.handle(payload);
  }
}
