import { ConfigService } from '@app/common';
import { ProviderEnum } from '@app/common/prisma/.generated/client';
import { Injectable, Logger } from '@nestjs/common';
import { ApiProviderManager } from '../../manager/api.manager';
import { TwitchSubscriptionDto } from './dto/subscription-request.dto';

@Injectable()
export class TwitchApiService {
  constructor(
    private readonly apiManager: ApiProviderManager,
    private readonly config: ConfigService,
  ) {}

  private readonly provider = ProviderEnum.TWITCH;
  private readonly logger = new Logger(TwitchApiService.name);

  public async getAppReteLimits() {
    return await this.apiManager.appProviderRequest(this.provider, {
      url: '/helix/eventsub/subscriptions',
      method: 'GET',
    });
  }

  public async subscribeToEvents(accountId: string) {
    const webhookCallback = new URL('/public/integration/twitch/webhooks', this.config.get('APP_BE_ORIGIN')).toString();
    const secret = this.config.get('TWITCH_HMAC_SECRET');

    const subBuilder = new TwitchSubscriptionDto(webhookCallback, secret, accountId);

    const results = await Promise.allSettled(
      subBuilder.subscriptions.map((body) =>
        this.apiManager.appProviderRequest(this.provider, {
          url: '/helix/eventsub/subscriptions',
          method: 'POST',
          data: body,
        }),
      ),
    );

    for (const [index, result] of results.entries()) {
      const type = subBuilder.subscriptions[index].type;

      if (result.status === 'fulfilled') {
        this.logger.debug(`Subscribe ${type} activated`);
      } else {
        this.logger.error(`Error ${type}: ${result.reason?.response?.data || result.reason}`);
      }
    }
  }

  public async unsubscribeFromEvent(eventId: string) {
    return await this.apiManager.appProviderRequest(this.provider, {
      url: `/helix/eventsub/subscriptions?id=${eventId}`,
      method: 'DELETE',
    });
  }
}
