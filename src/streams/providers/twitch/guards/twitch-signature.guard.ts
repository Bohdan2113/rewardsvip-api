import { ConfigService } from '@app/common';
import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable, RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import * as crypto from 'node:crypto';
import {
  TwitchHeaders,
  TwitchSupportedMessageType,
} from '../../../api-provider/provider-api/twitch/constants/twitch.constants';

@Injectable()
export class TwitchSignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  private readonly secret = this.config.get('TWITCH_HMAC_SECRET');
  private readonly maxSkewMs = 5 * 60 * 1000;

  private assertFreshTimestamp(timestamp: string) {
    const timestampMs = Date.parse(timestamp);

    if (!Number.isFinite(timestampMs) || Math.abs(Date.now() - timestampMs) > this.maxSkewMs) {
      throw new HttpException('Expired Twitch timestamp', HttpStatus.FORBIDDEN);
    }
  }

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RawBodyRequest<Request>>();

    const signature = req.header(TwitchHeaders.message_sub_signature);
    const id = req.header(TwitchHeaders.message_sub_id);
    const timestamp = req.header(TwitchHeaders.message_sub_timestamp);
    const messageType = req.header(TwitchHeaders.message_sub_type);

    if (messageType === TwitchSupportedMessageType.webhook_callback_verification) {
      return true;
    }

    if (!signature || !id || !timestamp || !req.rawBody) {
      throw new HttpException('Missing Twitch headers or raw body', HttpStatus.FORBIDDEN);
    }

    this.assertFreshTimestamp(timestamp);

    const message = id + timestamp + req.rawBody;
    const hmac = crypto.createHmac('sha256', this.secret).update(message).digest('hex');
    const expectedSignature = `sha256=${hmac}`;

    if (signature !== expectedSignature) {
      throw new HttpException('Invalid Twitch signature', HttpStatus.FORBIDDEN);
    }

    return true;
  }
}
