import { TwitchSupportedEvents } from '../../../api-provider/provider-api/twitch/constants/twitch.constants';
import { TwitchChannelChatMessagePayload } from '../../../api-provider/provider-api/twitch/types/channel.chat.message.type';
import { TwitchEventSub } from '../../../api-provider/provider-api/twitch/types/events.type';
import {
  TwitchStreamOnlinePayload,
  TwitchStreamOfflinePayload,
} from '../../../api-provider/provider-api/twitch/types/stream.status.type';

export interface TwitchEventPayload {
  [TwitchSupportedEvents.chatMessage]: TwitchChannelChatMessagePayload;
  [TwitchSupportedEvents.streamOnline]: TwitchStreamOnlinePayload;
  [TwitchSupportedEvents.streamOffline]: TwitchStreamOfflinePayload;
}

export interface TwitchStrategy<T extends TwitchEventSub> {
  readonly eventType: T;
  handle(payload: TwitchEventPayload[T]): Promise<void>;
}

export type AnyTwitchStrategy = TwitchStrategy<TwitchEventSub>;
export type AnyTwitchPayload = TwitchEventPayload[keyof TwitchEventPayload];
