import { ChallengeSignature, TwitchEventMethod, TwitchEventSub, TwitchMessageEvent } from './events.type';
import { TwitchSubscription } from './subscription.type';

export type TwitchSubscriptionRequest = {
  type: TwitchEventSub;
  version: string;
  condition: {
    broadcaster_user_id: string;
    user_id?: string;
  };
  transport: {
    method: TwitchEventMethod;
    callback: string;
    secret: string;
  };
};

export type TwitchChannelChatMessagePayload = {
  subscription: TwitchSubscription;
  event: TwitchMessageEvent;
} & ChallengeSignature;
