import { RedisService } from '@app/common';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { Body, Controller, Headers, HttpCode, Post, UseFilters, UseGuards } from '@nestjs/common';
import { ApiConsumes, ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HttpStatusCode } from 'axios';
import { REDIS_KEYS, WEBHOOK_EVENT_TTL } from '../../../constants/redis.constants';
import { WebhookFilter } from '../../webhook.filter';
import { KickHeaders } from '../dto/headers/header.dto';
import { KickSignatureGuard } from '../guards/kick-signature.guard';
import { KickService } from '../kick.service';

@ApiTags()
@SkipAuth()
@Controller('/public/integration/kick')
export class KickController {
  constructor(
    private readonly kickService: KickService,
    private readonly redis: RedisService,
  ) {}

  @ApiOperation({ description: 'Webhooks endpoint' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseGuards(KickSignatureGuard)
  @UseFilters(WebhookFilter)
  @HttpCode(HttpStatusCode.Ok)
  @ApiExcludeEndpoint()
  @Post('/webhooks')
  async webhook(@Headers() headers: KickHeaders, @Body() body: unknown) {
    const eventKey = REDIS_KEYS.kickWebhookEventKey(headers['kick-event-message-id']);
    const claimed = await this.redis.client.set(eventKey, 1, 'EX', WEBHOOK_EVENT_TTL, 'NX');
    if (!claimed) {
      return 'ok';
    }

    try {
      await this.kickService.executeEvent(headers['kick-event-type'], headers['kick-event-message-id'], body);
    } catch (error) {
      await this.redis.client.del(eventKey);
      throw error;
    }

    return 'ok';
  }
}
