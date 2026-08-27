import { Injectable } from '@nestjs/common';
import { KickEventPayload, KickStrategy, KickSupportedEvents } from '../types/kick.types';

@Injectable()
export class StreamMetadataStrategy implements KickStrategy<typeof KickSupportedEvents.streamMetadata> {
  public readonly eventType = KickSupportedEvents.streamMetadata;

  async handle(payload: KickEventPayload[typeof KickSupportedEvents.streamMetadata]): Promise<void> {
    console.log('New stream meta:', payload);
  }
}
