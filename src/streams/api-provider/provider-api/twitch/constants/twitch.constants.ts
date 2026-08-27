export const TwitchOAuth2AuthorizationUrl = 'https://id.twitch.tv';
export const TwitchApiUrl = 'https://api.twitch.tv';

export const TwitchSupportedMessageType = {
  webhook_callback_verification: 'webhook_callback_verification',
  notification: 'notification',
  revocation: 'revocation',
} as const;

export const TwitchSupportedEvents = {
  streamOnline: 'stream.online',
  streamOffline: 'stream.offline',
  chatMessage: 'channel.chat.message',
} as const;

export const TwitchMethods = {
  webhook: 'webhook',
} as const;

export const TwitchHeaders = {
  message_sub_signature: 'twitch-eventsub-message-signature',
  message_sub_id: 'twitch-eventsub-message-id',
  message_sub_timestamp: 'twitch-eventsub-message-timestamp',
  message_sub_type: 'twitch-eventsub-message-type',
} as const;
