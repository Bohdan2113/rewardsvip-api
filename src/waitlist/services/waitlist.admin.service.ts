import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { UpdateRequestAdminBody } from '../dto/requests/body/update-request.user.body';
import { FindContactsAdminQuery, FindContactsAdminQuerySort } from '../dto/requests/query/find-contacts.admin.query';
import { WaitlistAdminResponse } from '../dto/responses/waitlist.admin.response';

@Injectable()
export class WaitlistAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllRequests(query: FindContactsAdminQuery): Promise<PaginatedResponseShape<WaitlistAdminResponse>> {
    const search: Prisma.WaitlistWhereInput[] = [
      { kickUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { twitchUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { youtubeUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        user: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    const where: Prisma.WaitlistFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      status: { in: query.statuses ?? Prisma.skip },
      userId: { in: query.userIds ?? Prisma.skip },
    };

    const order: Record<FindContactsAdminQuerySort, Prisma.WaitlistOrderByWithRelationInput> = {
      [FindContactsAdminQuerySort.USERNAME]: { user: { username: query.sortOrder } },
      [FindContactsAdminQuerySort.STATUS]: { status: query.sortOrder },
      [FindContactsAdminQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindContactsAdminQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return await this.prisma.$.waitlist.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: WaitlistAdminResponse.prismaSelect(),
      },
    );
  }

  public async findRequest(creatorId: string): Promise<WaitlistAdminResponse> {
    const contact = await this.prisma.$.waitlist.findUnique({
      where: { id: creatorId },
      select: WaitlistAdminResponse.prismaSelect(),
    });

    if (!contact) {
      throw new NotFoundException({ code: 'CONTACT_NOT_FOUND' });
    }

    return contact;
  }

  public async updateRequest(creatorId: string, body: UpdateRequestAdminBody): Promise<WaitlistAdminResponse> {
    const contact = await this.prisma.$.waitlist.findUnique({
      select: { id: true },
      where: { id: creatorId },
    });

    if (!contact) {
      throw new BadRequestException({ code: 'CONTACT_NOT_FOUND' });
    }

    return await this.prisma.$.waitlist.update({
      select: WaitlistAdminResponse.prismaSelect(),
      where: { id: contact.id },
      data: {
        status: body.status ?? Prisma.skip,
        kickUsername: body.kickUsername ?? Prisma.skip,
        twitchUsername: body.twitchUsername ?? Prisma.skip,
        youtubeUsername: body.youtubeUsername ?? Prisma.skip,
      },
    });
  }

  public async deleteRequest(creatorId: string): Promise<WaitlistAdminResponse> {
    const contact = await this.prisma.$.waitlist.findUnique({
      select: { id: true },
      where: { id: creatorId },
    });

    if (!contact) {
      throw new BadRequestException({ code: 'CONTACT_NOT_FOUND' });
    }

    return await this.prisma.$.waitlist.delete({
      where: { id: contact.id },
      select: WaitlistAdminResponse.prismaSelect(),
    });
  }
}
