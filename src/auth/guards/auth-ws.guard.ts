import { AdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { Roles } from '@app/common/shared/decorators/roles.decorator';
import { Skip2FA } from '@app/common/shared/decorators/skip-2fa.decorator';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { PrismaService } from '../../../libs/common/src';

@Injectable()
export class AuthWsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToWs().getClient<Socket>();

    // AGGREGATE DECORATORS
    const skipAuth = this.reflector.getAllAndOverride(SkipAuth, [context.getHandler(), context.getClass()]);
    const skip2fa = this.reflector.getAllAndOverride(Skip2FA, [context.getHandler(), context.getClass()]);
    const roles = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);

    const adminPermissions = this.reflector.getAllAndOverride(AdminPermissions, [
      context.getHandler(),
      context.getClass(),
    ]);

    // COMMON CONDITIONS
    if (skipAuth) {
      return true;
    }

    if (request.request.isUnauthenticated()) {
      throw new WsException({ code: 'AUTH_UNAUTHORIZED_EXCEPTION' });
    }

    // USER ROLES
    const matchedRoles = roles?.filter((role) => request.request.user!.roles.includes(role));

    if (roles && !matchedRoles?.length) {
      throw new WsException({ code: 'ROLE_NOT_PERMITTED' });
    }

    // ADMIN PERMISSIONS
    if (adminPermissions && !adminPermissions.some((perm) => request.request.user!.adminPermissions.includes(perm))) {
      throw new WsException({ code: 'PERMISSION_NOT_PERMITTED' });
    }

    return true;
  }
}
