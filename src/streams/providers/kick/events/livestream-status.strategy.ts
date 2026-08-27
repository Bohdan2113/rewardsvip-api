import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { LivestreamStatusUpdatedEvent } from 'kick-api-types/payloads';
import { StreamService } from '../../../stream-actions/stream.service';
import { KickEventPayload, KickStrategy, KickSupportedEvents } from '../types/kick.types';

@Injectable()
export class LivestreamStatusStrategy implements KickStrategy<typeof KickSupportedEvents.livestreamStatus> {
  constructor(private readonly streamService: StreamService) {}

  public readonly eventType = KickSupportedEvents.livestreamStatus;

  public async handle(payload: KickEventPayload[typeof KickSupportedEvents.livestreamStatus]): Promise<void> {
    return payload.is_live ? await this.startStream(payload) : await this.endStream(payload);
  }

  private async startStream(payload: LivestreamStatusUpdatedEvent) {
    await this.streamService.startStream(String(payload.broadcaster.user_id), ProviderEnum.KICK);
  }

  private async endStream(payload: LivestreamStatusUpdatedEvent) {
    await this.streamService.endStream(String(payload.broadcaster.user_id), ProviderEnum.KICK);
  }
}
