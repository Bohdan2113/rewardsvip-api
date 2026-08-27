import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { Injectable } from '@nestjs/common';
import { ApiProviderManager } from '../../manager/api.manager';
import { KickEventsPayload } from './constants/kick.constants';
import { GetSubscriptionType } from './types/kick-response.type';

@Injectable()
export class KickApiService {
  constructor(private readonly apiManager: ApiProviderManager) {}

  private readonly provider = ProviderEnum.KICK;

  public async subscribeToEvents(accountId: string) {
    return await this.apiManager.request(this.provider, accountId, {
      url: '/events/subscriptions',
      method: 'POST',
      data: KickEventsPayload(accountId),
    });
  }

  public async getSubscription(accountId: string) {
    return await this.apiManager.request<GetSubscriptionType>(this.provider, accountId, {
      url: '/events/subscriptions',
      method: 'GET',
    });
  }

  public async unsubscribeFromEvents(accountId: string) {
    const eventSubs = await this.getSubscription(accountId);

    if (!eventSubs) {
      return null;
    }

    const subscriptionIds = eventSubs.data.data.map((event) => event.id);

    return await this.apiManager.request(this.provider, accountId, {
      url: '/events/subscriptions',
      method: 'DELETE',
      params: {
        id: subscriptionIds,
      },
    });
  }
}
