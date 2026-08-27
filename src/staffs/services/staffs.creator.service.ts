import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { UserMinimalResponse } from '../../auth/dto/responses/user.minimal.response';
import { CreateStaffCreatorBody } from '../dto/requests/body/create-staff.creator.body';
import { UpdateStaffCreatorBody } from '../dto/requests/body/update-staff.creator.body';
import {
  FindPossibleStaffsCreatorQuery,
  FindPossibleStaffsCreatorQuerySort,
} from '../dto/requests/query/find-available-staffs.creator.query';
import { FindStaffsCreatorQuery, FindStaffsCreatorQuerySort } from '../dto/requests/query/find-staffs.creator.query';
import { StaffCreatorResponse } from '../dto/responses/staff.creator.response';

@Injectable()
export class StaffsCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  private assertDelegatedStaffCanGrant(
    actorStaff: Express.Staff | undefined,
    permissions: Prisma.StaffModel['permissions'] | undefined,
  ): void {
    if (!actorStaff || !permissions) {
      return;
    }

    if (!permissions.every((permission) => actorStaff.permissions.includes(permission))) {
      throw new BadRequestException({ code: 'PERMISSION_NOT_PERMITTED' });
    }
  }

  public async findAllStaffs(
    creatorId: string,
    query: FindStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<StaffCreatorResponse>> {
    const search: Prisma.StaffWhereInput[] = [
      {
        member: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    const where: Prisma.StaffFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      creatorId: creatorId,
      status: { in: query.statuses ?? Prisma.skip },
      permissions: query.permissions ? { hasSome: query.permissions } : Prisma.skip,
    };

    const order: Record<FindStaffsCreatorQuerySort, Prisma.StaffOrderByWithRelationInput> = {
      [FindStaffsCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindStaffsCreatorQuerySort.STATUS]: { status: query.sortOrder },
      [FindStaffsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindStaffsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return await this.prisma.$.staff.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: StaffCreatorResponse.prismaSelect() },
    );
  }

  public async findAllPossibleStaffs(
    creatorId: string,
    query: FindPossibleStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<UserMinimalResponse>> {
    const search: Prisma.UserWhereInput[] = [
      {
        OR: [
          { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
          { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
        ],
      },
    ];

    const where: Prisma.UserFindManyArgs['where'] = {
      roles: { has: UserRole.CREATOR },
      OR: query.search ? search : Prisma.skip,
      staffsMember: { none: { creatorId: creatorId } },
      subscriptions: { some: { subscribedToId: creatorId } },
    };

    const order: Record<FindPossibleStaffsCreatorQuerySort, Prisma.UserOrderByWithRelationInput> = {
      [FindStaffsCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindStaffsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindStaffsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return await this.prisma.$.user.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: UserMinimalResponse.prismaSelect() },
    );
  }

  public async findOneStaff(creatorId: string, staffId: string): Promise<StaffCreatorResponse> {
    const staff = await this.prisma.$.staff.findUnique({
      select: StaffCreatorResponse.prismaSelect(),
      where: { id: staffId, creatorId: creatorId },
    });

    if (!staff) {
      throw new BadRequestException({ code: 'STAFF_NOT_FOUND' });
    }

    return staff;
  }

  public async createOneStaff(
    creatorId: string,
    actorStaff: Express.Staff | undefined,
    body: CreateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    const staff = await this.prisma.$.staff.findFirst({
      select: StaffCreatorResponse.prismaSelect(),
      where: { memberId: body.memberId, creatorId: creatorId },
    });

    if (staff) {
      throw new BadRequestException({ code: 'STAFF_ALREADY_EXISTS' });
    }
    if (creatorId === body.memberId) {
      throw new BadRequestException({ code: 'STAFF_CANNOT_BE_SELF' });
    }

    this.assertDelegatedStaffCanGrant(actorStaff, body.permissions);

    return this.prisma.$.staff.create({
      select: StaffCreatorResponse.prismaSelect(),
      data: { creatorId: creatorId, memberId: body.memberId, permissions: body.permissions },
    });
  }

  public async updateOneStaff(
    creatorId: string,
    actorStaff: Express.Staff | undefined,
    staffId: string,
    body: UpdateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    const staff = await this.prisma.$.staff.findUnique({
      select: StaffCreatorResponse.prismaSelect(),
      where: { id: staffId, creatorId: creatorId },
    });

    if (!staff) {
      throw new BadRequestException({ code: 'STAFF_NOT_FOUND' });
    }

    this.assertDelegatedStaffCanGrant(actorStaff, body.permissions);

    return this.prisma.$.staff.update({
      select: StaffCreatorResponse.prismaSelect(),
      where: { id: staff.id },
      data: {
        permissions: body.permissions ?? Prisma.skip,
        status: body.status ?? Prisma.skip,
      },
    });
  }

  public async deleteOneStaff(creatorId: string, staffId: string): Promise<StaffCreatorResponse> {
    const staff = await this.prisma.$.staff.findUnique({
      select: { id: true },
      where: { id: staffId, creatorId: creatorId },
    });

    if (!staff) {
      throw new BadRequestException({ code: 'STAFF_NOT_FOUND' });
    }

    return this.prisma.$.staff.delete({
      select: StaffCreatorResponse.prismaSelect(),
      where: { id: staff.id },
    });
  }
}
