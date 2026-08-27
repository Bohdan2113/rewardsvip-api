import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { getClientIp } from '@supercharge/request-ip';
import { Request } from 'express';

@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
  protected async getTracker(request: Request): Promise<string> {
    if (request.user) {
      return String(request.user.id);
    } else {
      return String(request.header('cf-connecting-ip') ?? getClientIp(request));
    }
  }
}
