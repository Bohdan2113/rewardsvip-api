import { BadRequestException, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { DateTime } from 'luxon';
import { PrismaService } from '../../../libs/common/src';
import { AdminPermission, Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CloseUserSessionsBody } from '../dto/requests/body/close-user-sessions.creator.body';
import { CreateUserNoteCreatorBody } from '../dto/requests/body/create-user-note.creator.body';
import { DisableUserTwoFactorBody } from '../dto/requests/body/disable-user-twofactor.admin.body';
import { PatchUserAdminBody } from '../dto/requests/body/patch-user.admin.body';
import { UpdateUserNoteCreatorBody } from '../dto/requests/body/update-user-note.creator.body';
import {
  FindUsersNotesCreatorQuery,
  FindUsersNotesCreatorQuerySort,
} from '../dto/requests/query/find-users-notes.creator.query';
import { FindUsersAdminQuery, FindUsersAdminQuerySort } from '../dto/requests/query/find-users.admin.query';
import { UserNoteAdminResponse } from '../dto/responses/user-note.admin.response';
import { UserStatisticUserResponse } from '../dto/responses/user-statistic.user.response';
import { UserAdminResponse } from '../dto/responses/user.admin.response';
import { UsersNotificationsService } from './users.notifications.service';

@Injectable()
export class UsersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersNotificationsService: UsersNotificationsService,
  ) {}

  public async findAllUsers(query: FindUsersAdminQuery): Promise<PaginatedResponseShape<UserAdminResponse>> {
    const search: Prisma.UserWhereInput[] = [
      { email: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.UserFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      roles: { hasSome: query.roles ?? [UserRole.USER] },
      isDeleted: query.isDeleted ?? Prisma.skip,
      multiAccountsDetected: query.multiAccountsDetected ?? Prisma.skip,
      oauthTokens: query.providers ? { some: { provider: { in: query.providers } } } : Prisma.skip,
      casinoReferrals: query.casinos ? { some: { providerId: { in: query.casinos } } } : Prisma.skip,
      subscriptions: query.creatorIds
        ? { some: { subscribedToId: query.creatorIds ? { in: query.creatorIds } : Prisma.skip } }
        : Prisma.skip,
    };

    const order: Record<FindUsersAdminQuerySort, Prisma.UserOrderByWithRelationInput> = {
      [FindUsersAdminQuerySort.ID]: { id: query.sortOrder },
      [FindUsersAdminQuerySort.EMAIL]: { email: query.sortOrder },
      [FindUsersAdminQuerySort.USERNAME]: { username: query.sortOrder },
      [FindUsersAdminQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindUsersAdminQuerySort.ADMIN_GRANTED_AT]: { adminGrantedAt: query.sortOrder },
    };

    return await this.prisma.$.user.findManyWithCount(
      { take: query.take, skip: query.skip },
      { where, orderBy: order[query.sort], select: UserAdminResponse.prismaSelect() },
    );
  }

  public async findOneUser(userId: string): Promise<UserAdminResponse> {
    const user = await this.prisma.$.user.findUnique({
      select: UserAdminResponse.prismaSelect(),
      where: { id: userId, roles: { has: UserRole.USER } },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return user;
  }

  public async findUserStatistic(userId: string): Promise<UserStatisticUserResponse> {
    const statistic = await this.prisma.$.userStatistic.findFirst({
      select: UserStatisticUserResponse.prismaSelect(),
      where: { userId: userId },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return statistic;
  }

  private assertCanPatchAdminFields(actor: Express.User, body: PatchUserAdminBody): void {
    const changesAdminRole = typeof body.roles !== 'undefined' && body.roles.includes(UserRole.ADMIN);
    const changesAdminPermissions = typeof body.adminPermissions !== 'undefined';

    if (
      (changesAdminRole || changesAdminPermissions) &&
      !actor.adminPermissions.includes(AdminPermission.ADMINS_MANAGEMENT)
    ) {
      throw new BadRequestException({ code: 'PERMISSION_NOT_PERMITTED' });
    }
  }

  public async patchUser(actor: Express.User, userId: string, body: PatchUserAdminBody): Promise<UserAdminResponse> {
    const user = await this.prisma.$.user.findUnique({
      where: { id: userId, roles: { has: UserRole.USER } },
      select: { id: true, roles: true, twoFactorEmailEnabled: true },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    if (typeof body.email === 'string') {
      const exists = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: { id: { not: user.id }, email: { equals: body.email, mode: 'insensitive' } },
      });

      if (exists) {
        throw new BadRequestException({ code: 'USER_EXISTS', message: 'Email already exists' });
      }
    }

    if (typeof body.username === 'string') {
      const exists = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: { id: { not: user.id }, username: { equals: body.username, mode: 'insensitive' } },
      });

      if (exists) {
        throw new BadRequestException({ code: 'USER_EXISTS', message: 'Username already exists' });
      }
    }

    this.assertCanPatchAdminFields(actor, body);

    const adminGranted = body.roles && !user.roles.includes(UserRole.ADMIN) && body.roles.includes(UserRole.ADMIN);

    return await this.prisma.$.user.update({
      select: UserAdminResponse.prismaSelect(),
      where: { id: user.id },
      data: {
        roles: body.roles ?? Prisma.skip,
        email: body.email ?? Prisma.skip,
        username: body.username ?? Prisma.skip,
        isDeleted: body.isDeleted ?? Prisma.skip,
        twoFactorEmailEnabled: adminGranted ?? Prisma.skip,
        adminPermissions: body.adminPermissions ?? Prisma.skip,
        adminGrantedAt: adminGranted ? DateTime.now().toJSDate() : null,
      },
    });
  }

  public async findUserNotes(
    userId: string,
    query: FindUsersNotesCreatorQuery,
  ): Promise<PaginatedResponseShape<UserNoteAdminResponse>> {
    const search: Prisma.UserNoteWhereInput[] = [
      { note: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { tags: { has: query.search ?? Prisma.skip } },
    ];

    const where: Prisma.UserNoteFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      subscriptionId: null,
      userId: userId,
    };

    const order: Record<FindUsersNotesCreatorQuerySort, Prisma.UserNoteOrderByWithRelationInput> = {
      [FindUsersNotesCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindUsersNotesCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindUsersNotesCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return this.prisma.$.userNote.findManyWithCount(
      { skip: query.skip, take: query.take },
      { select: UserNoteAdminResponse.prismaSelect(), orderBy: order[query.sort], where: where },
    );
  }

  public async findUserNote(userNoteId: string): Promise<UserNoteAdminResponse> {
    const note = await this.prisma.$.userNote.findFirst({
      select: UserNoteAdminResponse.prismaSelect(),
      where: { id: userNoteId, subscriptionId: null },
    });

    if (!note) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOTE_NOT_FOUND' });
    }

    return note;
  }

  public async createUserNote(userId: string, body: CreateUserNoteCreatorBody): Promise<UserNoteAdminResponse> {
    return await this.prisma.$.userNote.create({
      select: UserNoteAdminResponse.prismaSelect(),
      data: { userId: userId, note: body.note, tags: body.tags },
    });
  }

  public async updateUserNote(userNoteId: string, body: UpdateUserNoteCreatorBody): Promise<UserNoteAdminResponse> {
    const note = await this.prisma.$.userNote.findFirst({
      select: { id: true },
      where: { id: userNoteId, subscriptionId: null },
    });

    if (!note) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOTE_NOT_FOUND' });
    }

    return await this.prisma.$.userNote.update({
      where: { id: note.id },
      select: UserNoteAdminResponse.prismaSelect(),
      data: { note: body.note ?? Prisma.skip, tags: body.tags ?? Prisma.skip },
    });
  }

  public async deleteUserNote(userNoteId: string): Promise<UserNoteAdminResponse> {
    const note = await this.prisma.$.userNote.findFirst({
      select: { id: true },
      where: { id: userNoteId, subscriptionId: null },
    });

    if (!note) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOTE_NOT_FOUND' });
    }

    return await this.prisma.$.userNote.delete({
      select: UserNoteAdminResponse.prismaSelect(),
      where: { id: note.id },
    });
  }

  public async closeUserSessions(req: Request, body: CloseUserSessionsBody): Promise<void> {
    const existingSessions = await this.prisma.$.userSession.findMany({
      select: { id: true, sessionId: true },
      where: { id: { in: body.sessionIds } },
    });

    if (!existingSessions.length) {
      throw new BadRequestException({ code: 'USER_SESSION_NOT_FOUND' });
    }

    for (const session of existingSessions) {
      req.sessionStore.destroy(session.sessionId!);
    }

    await this.prisma.$.userSession.updateMany({
      where: { id: { in: existingSessions.map((session) => session.id) } },
      data: { isDeleted: true },
    });
  }

  public async disableEmailTwoFactor(body: DisableUserTwoFactorBody) {
    const users = await this.prisma.$.user.findMany({
      where: { id: { in: body.userIds }, twoFactorEmailEnabled: true },
      select: { id: true, twoFactorEmailEnabled: true },
    });

    if (!users.length) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.updateMany({
        where: { id: { in: users.map((user) => user.id) } },
        data: { twoFactorEmailEnabled: false, sessionVersion: { increment: 1 } },
      });

      for (const user of users) {
        await this.usersNotificationsService.send2faDisabledNotification(user, tx);
      }
    });
  }

  public async disableToptTwoFactor(body: DisableUserTwoFactorBody) {
    const users = await this.prisma.$.user.findMany({
      where: { id: { in: body.userIds }, twoFactorToptEnabled: true, twoFactorToptSecret: { not: null } },
      select: { id: true, twoFactorEmailEnabled: true },
    });

    if (!users.length) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.updateMany({
        where: { id: { in: users.map((user) => user.id) } },
        data: {
          twoFactorToptEnabled: false,
          twoFactorToptSecret: null,
          twoFactorToptBackups: [],
          sessionVersion: { increment: 1 },
        },
      });

      for (const user of users) {
        await this.usersNotificationsService.send2faDisabledNotification(user, tx);
      }
    });
  }
}
