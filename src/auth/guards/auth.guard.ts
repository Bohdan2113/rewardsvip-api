import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { isUUID } from 'class-validator';
import { Request, Response } from 'express';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { StaffStatus, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { Roles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { Skip2FA } from '../../../libs/common/src/shared/decorators/skip-2fa.decorator';
import { StaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { UserCommonResponse } from '../dto/responses/user.common.response';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    // AGGREGATE DECORATORS
    const skipAuth = this.reflector.getAllAndOverride(SkipAuth, [context.getHandler(), context.getClass()]);
    const skip2fa = this.reflector.getAllAndOverride(Skip2FA, [context.getHandler(), context.getClass()]);
    const roles = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);

    const staffPermissions = this.reflector.getAllAndOverride(StaffPermissions, [
      context.getHandler(),
      context.getClass(),
    ]);
    const adminPermissions = this.reflector.getAllAndOverride(AdminPermissions, [
      context.getHandler(),
      context.getClass(),
    ]);

    // COMMON CONDITIONS
    if (skipAuth) {
      return true;
    }

    if (request.isUnauthenticated()) {
      const session = this.config.getSessionOptions();
      const cookie = this.config.getCookiesOptions();

      response.clearCookie(session.name!, cookie);
      throw new UnauthorizedException({ code: 'AUTH_UNAUTHORIZED_EXCEPTION' });
    }

    // TWO FACTOR
    if (!skip2fa && !request.session.twoFactorVerified) {
      if (request.user!.twoFactorEmailEnabled && request.user!.twoFactorToptEnabled) {
        throw new ForbiddenException({ code: 'AUTH_TWO_FACTOR_BOTH_REQUIRED' });
      }
      if (request.user!.twoFactorEmailEnabled) {
        throw new ForbiddenException({ code: 'AUTH_TWO_FACTOR_EMAIL_REQUIRED' });
      }
      if (request.user!.twoFactorToptEnabled) {
        throw new ForbiddenException({ code: 'AUTH_TWO_FACTOR_TOPT_REQUIRED' });
      }
    }

    // USER ROLES
    if (roles && !roles.some((role) => request.user!.roles.includes(role))) {
      throw new ForbiddenException({ code: 'ROLE_NOT_PERMITTED' });
    }

    // ADMIN PERMISSIONS
    if (adminPermissions && !adminPermissions.some((perm) => request.user!.adminPermissions.includes(perm))) {
      throw new ForbiddenException({ code: 'PERMISSION_NOT_PERMITTED' });
    }

    // ADMIN AND STAFF PERMISSIONS
    if (staffPermissions && isUUID(String(request.header('As-Creator-Id')))) {
      const creator = await this.prisma.$.user.findFirst({
        select: UserCommonResponse.prismaSelect(),
        where: { id: String(request.header('As-Creator-Id')), isApproved: true, isDeleted: false },
      });

      if (!creator || !creator.roles.includes(UserRole.CREATOR)) {
        throw new ForbiddenException({ code: 'CREATOR_NOT_FOUND' });
      }

      const staff = await this.prisma.$.staff.findFirst({
        select: { id: true, permissions: true, status: true },
        where: { memberId: request.user!.id, creatorId: creator.id },
      });

      if (!staff || staff.status !== StaffStatus.ACTIVE) {
        throw new ForbiddenException({ code: 'STAFF_NOT_FOUND' });
      }
      if (staffPermissions && !staffPermissions.some((permission) => staff.permissions.includes(permission))) {
        throw new ForbiddenException({ code: 'PERMISSION_NOT_PERMITTED' });
      }

      Object.assign<typeof request, Pick<typeof request, 'user' | 'staff'>>(request, { staff, user: creator });
    }

    return true;
  }
}
