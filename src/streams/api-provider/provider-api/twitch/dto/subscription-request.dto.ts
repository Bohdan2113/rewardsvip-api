import { TwitchSupportedEvents } from '../constants/twitch.constants';
import { TwitchSubscriptionRequest } from '../types/subscription.type';

export class TwitchSubscriptionDto {
  constructor(
    private readonly webhookUrl: string,
    private readonly secret: string,
    private readonly accountId: string,
  ) {
    this.generateWebhookSubs();
  }

  private readonly subscriptionPayload: TwitchSubscriptionRequest[] = [];

  get subscriptions() {
    return this.subscriptionPayload;
  }

  private generateWebhookSubs() {
    const events = Object.entries(TwitchSupportedEvents);
    for (const [_, value] of events) {
      const condition: TwitchSubscriptionRequest['condition'] = {
        broadcaster_user_id: this.accountId,
      };

      if (value === 'channel.chat.message') {
        condition.user_id = this.accountId;
      }
      this.subscriptionPayload.push({
        type: value,
        version: '1',
        condition,
        transport: {
          method: 'webhook',
          callback: this.webhookUrl,
          secret: this.secret,
        },
      });
    }
  }
}
