import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { TwitchSupportedEvents } from '../../../api-provider/provider-api/twitch/constants/twitch.constants';
import { StreamService } from '../../../stream-actions/stream.service';
import { ProducerPushMessage } from '../../../stream-tracker/stream-producer/types/producer.type';
import { TwitchEventPayload, TwitchStrategy } from '../types/twitch.types';

@Injectable()
export class ChannelChatMessageStrategy implements TwitchStrategy<typeof TwitchSupportedEvents.chatMessage> {
  constructor(private readonly streamService: StreamService) {}

  public readonly eventType = TwitchSupportedEvents.chatMessage;

  async handle(payload: TwitchEventPayload[typeof TwitchSupportedEvents.chatMessage]): Promise<void> {
    const message: ProducerPushMessage = {
      streamId: payload.subscription.condition.broadcaster_user_id,
      userId: payload.event.chatter_user_id,
      timestamp: Math.floor(DateTime.now().toSeconds()),
      event: 'message',
      provider: ProviderEnum.TWITCH,
    };
    await this.streamService.pushMessage(payload.event.message_id, message);
  }
}
