import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { TwitchSupportedEvents } from '../../../api-provider/provider-api/twitch/constants/twitch.constants';
import { StreamService } from '../../../stream-actions/stream.service';
import { TwitchEventPayload, TwitchStrategy } from '../types/twitch.types';

@Injectable()
export class StreamOfflineStatusStrategy implements TwitchStrategy<typeof TwitchSupportedEvents.streamOffline> {
  constructor(private readonly streamService: StreamService) {}

  public readonly eventType = TwitchSupportedEvents.streamOffline;

  public async handle(payload: TwitchEventPayload[typeof TwitchSupportedEvents.streamOffline]): Promise<void> {
    const streamerID = payload.event.broadcaster_user_id;
    await this.streamService.endStream(streamerID, ProviderEnum.TWITCH);
  }
}
