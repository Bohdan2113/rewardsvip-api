import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { StreamService } from '../../../stream-actions/stream.service';
import { ProducerPushMessage } from '../../../stream-tracker/stream-producer/types/producer.type';
import { KickEventPayload, KickStrategy, KickSupportedEvents } from '../types/kick.types';

@Injectable()
export class ChatMessageSentStrategy implements KickStrategy<typeof KickSupportedEvents.chatMessageSent> {
  constructor(private readonly streamService: StreamService) {}

  public readonly eventType = KickSupportedEvents.chatMessageSent;

  async handle(payload: KickEventPayload[typeof KickSupportedEvents.chatMessageSent]): Promise<void> {
    const message: ProducerPushMessage = {
      streamId: String(payload.broadcaster.user_id),
      userId: String(payload.sender.user_id),
      timestamp: Math.floor(DateTime.now().toSeconds()),
      event: 'message',
      provider: ProviderEnum.KICK,
    };

    await this.streamService.pushMessage(payload.message_id, message);
  }
}
