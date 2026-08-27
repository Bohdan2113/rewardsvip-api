import { ConfigService } from '@app/common';
import { BadRequestException, CanActivate, ExecutionContext, Injectable, Logger, RawBodyRequest } from '@nestjs/common';
import crypto from 'crypto';
import { Request } from 'express';
import fs from 'fs';
import path from 'path';

@Injectable()
export class KickSignatureGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  private readonly logger = new Logger(KickSignatureGuard.name);
  private readonly publicKey: string = fs.readFileSync(path.join(process.cwd(), 'kick.public.key')).toString();
  private readonly maxSkewMs = 5 * 60 * 1000;

  private assertFreshTimestamp(timestamp: string | undefined) {
    const parsed = timestamp ? Date.parse(timestamp) : Number.NaN;
    const numeric = timestamp && /^\d+$/.test(timestamp) ? Number(timestamp) : Number.NaN;
    const timestampMs = Number.isFinite(parsed) ? parsed : numeric < 10_000_000_000 ? numeric * 1000 : numeric;

    if (!Number.isFinite(timestampMs) || Math.abs(Date.now() - timestampMs) > this.maxSkewMs) {
      throw new BadRequestException({ code: 'INTEGRATION_KICK_WEBHOOK_TIMESTAMP_EXPIRED' });
    }
  }

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RawBodyRequest<Request>>();

    const timestamp = request.header('kick-event-message-timestamp');
    this.assertFreshTimestamp(timestamp);

    const data = `${request.header('kick-event-message-id')}.${timestamp}.${request.rawBody}`;
    const signature = Buffer.from(String(request.header('kick-event-signature')), 'base64');

    if (!crypto.createVerify('RSA-SHA256').update(data).verify(this.publicKey, signature)) {
      this.logger.error(`Invalid signature for Kick webhook`);
      throw new BadRequestException({ code: 'INTEGRATION_KICK_INVALID_WEBHOOK_SIGNATURE' });
    }

    return true;
  }
}
