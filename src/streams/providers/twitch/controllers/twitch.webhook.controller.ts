import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { Body, Controller, Headers, Post, Res, UseFilters, UseGuards } from '@nestjs/common';
import { ApiConsumes, ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HttpStatusCode } from 'axios';
import { Response } from 'express';
import {
  TwitchHeaders,
  TwitchSupportedMessageType,
} from '../../../api-provider/provider-api/twitch/constants/twitch.constants';
import { TwitchApiService } from '../../../api-provider/provider-api/twitch/twitch.api';
import { TwitchSupportedMessage } from '../../../api-provider/provider-api/twitch/types/events.type';
import { WebhookFilter } from '../../webhook.filter';
import { TwitchSignatureGuard } from '../guards/twitch-signature.guard';
import { TwitchService } from '../twitch.service';
import { AnyTwitchPayload } from '../types/twitch.types';
import { RedisService } from '@app/common';
import { REDIS_KEYS, WEBHOOK_EVENT_TTL } from '../../../constants/redis.constants';

const TWITCH_CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{1,512}$/;

@ApiTags()
@SkipAuth()
@Controller('/public/integration/twitch')
export class TwitchController {
  constructor(
    private readonly twitchService: TwitchService,
    public readonly twitchApiService: TwitchApiService,
    private readonly redis: RedisService,
  ) {}

  @ApiOperation({ description: 'Webhooks endpoint' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseGuards(TwitchSignatureGuard)
  @UseFilters(WebhookFilter)
  @ApiExcludeEndpoint()
  @Post('/webhooks')
  async webhook(
    @Body() body: AnyTwitchPayload,
    @Headers(TwitchHeaders.message_sub_type) msgType: TwitchSupportedMessage,
    @Headers(TwitchHeaders.message_sub_id) eventId: string,
    @Res() res: Response,
  ): Promise<void> {
    if (msgType === TwitchSupportedMessageType.webhook_callback_verification) {
      const challenge = typeof body?.challenge === 'string' ? body.challenge : '';
      if (!TWITCH_CHALLENGE_PATTERN.test(challenge)) {
        res.status(HttpStatusCode.BadRequest).type('text/plain').send('invalid challenge');
        return;
      }

      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Length', Buffer.byteLength(challenge, 'utf8').toString());
      res.status(HttpStatusCode.Ok).send(challenge);
      return;
    }

    if (!body.subscription.type) {
      res.status(HttpStatusCode.Ok).type('text/plain').send('ok');
      return;
    }

    const eventKey = REDIS_KEYS.twitchWebhookEventKey(eventId);
    const claimed = await this.redis.client.set(eventKey, 1, 'EX', WEBHOOK_EVENT_TTL, 'NX');
    if (!claimed) {
      res.status(HttpStatusCode.Ok).type('text/plain').send('ok');
      return;
    }

    try {
      await this.twitchService.executeEvent(body.subscription.type, eventId, body);
    } catch (error) {
      await this.redis.client.del(eventKey);
      throw error;
    }
    res.status(HttpStatusCode.Ok).type('text/plain').send('ok');
  }
}
