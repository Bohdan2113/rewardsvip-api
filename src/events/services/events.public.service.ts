import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src/prisma';
import { Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindEventsCreatorQuerySort } from '../dto/requests/query/find-events.creator.query';
import { FindEventsPublicQuery } from '../dto/requests/query/find-events.user.query';
import { EventPublicResponse } from '../dto/responses/event.public.response';

@Injectable()
export class EventsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllEvents(query: FindEventsPublicQuery): Promise<PaginatedResponseShape<EventPublicResponse>> {
    const search: Prisma.EventWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        user: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    const where: Prisma.EventFindManyArgs['where'] = {
      isDeleted: false,
      OR: query.search ? search : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      userId: { in: query.creatorIds ?? Prisma.skip },
      user: {
        roles: { has: UserRole.CREATOR },
        isApproved: true,
        isDeleted: false,
        settings: { maintanceMode: false },
      },
      startingAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
    };

    const order: Record<FindEventsCreatorQuerySort, Prisma.EventOrderByWithRelationInput> = {
      [FindEventsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindEventsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindEventsCreatorQuerySort.STARTING_AT]: { startingAt: query.sortOrder },
      [FindEventsCreatorQuerySort.ENDEDING_AT]: { endingAt: query.sortOrder },
      [FindEventsCreatorQuerySort.TYPE]: { type: query.sortOrder },
    };

    return await this.prisma.$.event.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: EventPublicResponse.prismaSelect(),
        where: where,
        orderBy: order[query.sort],
      },
    );
  }

  public async findOneEventById(eventId: string): Promise<EventPublicResponse> {
    const event = await this.prisma.$.event.findFirst({
      select: EventPublicResponse.prismaSelect(),
      where: {
        id: eventId,
        isDeleted: false,
        user: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
    });

    if (!event) {
      throw new BadRequestException({ code: 'EVENT_NOT_FOUND' });
    }

    return event;
  }
}
