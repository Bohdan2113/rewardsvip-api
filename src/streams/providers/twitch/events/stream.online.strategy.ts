import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { TwitchSupportedEvents } from '../../../api-provider/provider-api/twitch/constants/twitch.constants';
import { StreamService } from '../../../stream-actions/stream.service';
import { TwitchEventPayload, TwitchStrategy } from '../types/twitch.types';

@Injectable()
export class StreamOnlineStatusStrategy implements TwitchStrategy<typeof TwitchSupportedEvents.streamOnline> {
  constructor(private readonly streamService: StreamService) {}

  public readonly eventType = TwitchSupportedEvents.streamOnline;

  public async handle(payload: TwitchEventPayload[typeof TwitchSupportedEvents.streamOnline]): Promise<void> {
    const streamerID = payload.event.broadcaster_user_id;
    await this.streamService.startStream(streamerID, ProviderEnum.TWITCH);
  }
}
