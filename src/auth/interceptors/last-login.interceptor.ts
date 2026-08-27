import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Request } from 'express';
import { DateTime } from 'luxon';
import { PrismaService } from '../../../libs/common/src/prisma/prisma.service';

@Injectable()
export class LastLoginInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  public async intercept(context: ExecutionContext, next: CallHandler): Promise<any> {
    const request = context.switchToHttp().getRequest<Request>();

    // LAST LOGIN TIME
    if (typeof request.user !== 'undefined') {
      await this.prisma.$.user.update({
        select: { id: true },
        where: { id: request.user.id },
        data: { lastLoginAt: DateTime.now().toJSDate() },
      });
    }
    if (typeof request.staff !== 'undefined') {
      await this.prisma.$.staff.update({
        select: { id: true },
        where: { id: request.staff.id },
        data: { lastLoginAt: DateTime.now().toJSDate() },
      });
    }

    return next.handle();
  }
}
