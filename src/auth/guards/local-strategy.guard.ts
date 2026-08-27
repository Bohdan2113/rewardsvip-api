import { CanActivate, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { ProviderEnum } from '../../../libs/common/src/prisma/.generated/client';

export class LocalAuthGuard extends AuthGuard(ProviderEnum.LOCAL) implements CanActivate {
  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    await super.canActivate(context);
    await super.logIn(request);

    return true;
  }
}
