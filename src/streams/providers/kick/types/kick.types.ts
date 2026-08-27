import { ChatMessageEvent, LivestreamStatusUpdatedEvent } from 'kick-api-types/payloads';

export const KickSupportedEvents = {
  livestreamStatus: 'livestream.status.updated',
  chatMessageSent: 'chat.message.sent',
  streamMetadata: 'livestream.metadata.updated',
} as const;

export type KickEventType = (typeof KickSupportedEvents)[keyof typeof KickSupportedEvents];

export interface KickEventPayload {
  [KickSupportedEvents.livestreamStatus]: LivestreamStatusUpdatedEvent;
  [KickSupportedEvents.chatMessageSent]: ChatMessageEvent;
  [KickSupportedEvents.streamMetadata]: unknown;
}

export interface KickStrategy<T extends KickEventType> {
  readonly eventType: T;
  handle(payload: KickEventPayload[T]): Promise<void>;
}

export type AnyKickStrategy = KickStrategy<KickEventType>;
