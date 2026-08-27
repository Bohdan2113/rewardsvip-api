import { TwitchEventMethod, TwitchEventSub } from './events.type';

export type TwitchTransport = {
  method: TwitchEventMethod;
  callback: string;
  secret: string;
};

export type TwitchSubscriptionRequest = {
  type: TwitchEventSub;
  version: string;
  condition: { broadcaster_user_id: string; user_id?: string };
  transport: TwitchTransport;
};

export interface TwitchSubscription extends Omit<TwitchSubscriptionRequest, 'transport'> {
  id: string;
  status: 'enabled';
  transport: Omit<TwitchTransport, 'secret'>;
  created_at: Date;
  cost: number;
}
