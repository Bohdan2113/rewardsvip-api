import { TwitchStreamOnlineEvent, TwitchStreamOfflineEvent, ChallengeSignature } from './events.type';
import { TwitchSubscription } from './subscription.type';

export type TwitchStreamOnlinePayload = {
  subscription: TwitchSubscription;
  event: TwitchStreamOnlineEvent;
} & ChallengeSignature;

export type TwitchStreamOfflinePayload = {
  subscription: TwitchSubscription;
  event: TwitchStreamOfflineEvent;
} & ChallengeSignature;
