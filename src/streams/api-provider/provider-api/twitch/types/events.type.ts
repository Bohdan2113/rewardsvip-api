import { TwitchMethods, TwitchSupportedEvents, TwitchSupportedMessageType } from '../constants/twitch.constants';

export type TwitchSupportedMessage = (typeof TwitchSupportedMessageType)[keyof typeof TwitchSupportedMessageType];
export type TwitchEventSub = (typeof TwitchSupportedEvents)[keyof typeof TwitchSupportedEvents];
export type TwitchEventMethod = (typeof TwitchMethods)[keyof typeof TwitchMethods];

export type ChallengeSignature = {
  challenge?: string;
};

export type TwitchMessageEvent = {
  broadcaster_user_id: string;
  broadcaster_user_login: string;
  broadcaster_user_name: string;
  chatter_user_id: string;
  chatter_user_login: string;
  chatter_user_name: string;
  message_id: string;
  source_message_id: unknown;
  is_source_only: unknown;
  message: unknown;
  color: string;
  badges: unknown[];
  source_badges: unknown;
  message_type: string;
  cheer: unknown;
  reply: unknown;
  channel_points_custom_reward_id: unknown;
  channel_points_animation_id: unknown;
};

export type TwitchStreamOnlineEvent = {
  id: string;
  broadcaster_user_id: string;
  broadcaster_user_login: string;
  broadcaster_user_name: string;
  type: string;
  started_at: Date;
};

export type TwitchStreamOfflineEvent = Omit<TwitchStreamOnlineEvent, 'id' | 'type' | 'started_at'>;
