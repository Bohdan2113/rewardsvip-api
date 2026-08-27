import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { CreateEventCreatorBody } from '../dto/requests/body/create-event.creator.body';
import { UpdateEventCreatorBody } from '../dto/requests/body/update-event.creator.body';
import { FindEventsCreatorQuery, FindEventsCreatorQuerySort } from '../dto/requests/query/find-events.creator.query';
import { EventCreatorResponse } from '../dto/responses/event.creator.response';
import { EventsNotificationsService } from './events.notifications.service';

@Injectable()
export class EventsCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly eventsNotificationsService: EventsNotificationsService,
  ) {}

  public async findAllEvents(
    creatorId: string,
    query: FindEventsCreatorQuery,
  ): Promise<PaginatedResponseShape<EventCreatorResponse>> {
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
      userId: creatorId,
      isDeleted: false,
      OR: query.search ? search : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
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
        where: where,
        select: EventCreatorResponse.prismaSelect(),
        orderBy: order[query.sort],
      },
    );
  }

  public async findOneEventById(creatorId: string, eventId: string): Promise<EventCreatorResponse> {
    const event = await this.prisma.$.event.findFirst({
      select: EventCreatorResponse.prismaSelect(),
      where: { id: eventId, userId: creatorId, isDeleted: false },
    });

    if (!event) {
      throw new BadRequestException({ code: 'EVENT_NOT_FOUND' });
    }

    return event;
  }

  public async createEvent(creatorId: string, body: CreateEventCreatorBody): Promise<EventCreatorResponse> {
    const imageUrl = body.image ? await this.filesService.uploadFile(FileType.EVENT, body.image) : Prisma.skip;

    return await this.prisma.$.$transaction(async (tx) => {
      const event = await tx.event.create({
        select: EventCreatorResponse.prismaSelect(),
        data: {
          userId: creatorId,
          type: body.type,
          title: body.title,
          description: body.description,
          startingAt: body.startingAt,
          endingAt: body.endingAt,
          imageUrl: body.image === null ? null : imageUrl,
          platform: typeof body.platform !== 'undefined' ? body.platform : Prisma.skip,
        },
      });

      await this.eventsNotificationsService.sendEventNewNotification(event, tx);

      return event;
    });
  }

  public async updateEvent(
    creatorId: string,
    eventId: string,
    body: UpdateEventCreatorBody,
  ): Promise<EventCreatorResponse> {
    const event = await this.prisma.$.event.findFirst({
      select: { id: true },
      where: { id: eventId, userId: creatorId, isDeleted: false },
    });

    if (!event) {
      throw new BadRequestException({ code: 'EVENT_NOT_FOUND' });
    }

    const imageUrl = body.image ? await this.filesService.uploadFile(FileType.EVENT, body.image) : Prisma.skip;

    return await this.prisma.$.$transaction(async (tx) => {
      const updatedEvent = await tx.event.update({
        select: EventCreatorResponse.prismaSelect(),
        where: { id: event.id, isDeleted: false },
        data: {
          type: body.type ?? Prisma.skip,
          title: body.title ?? Prisma.skip,
          description: body.description ?? Prisma.skip,
          startingAt: body.startingAt ?? Prisma.skip,
          endingAt: body.endingAt ?? Prisma.skip,
          imageUrl: body.image === null ? null : imageUrl,
          platform: typeof body.platform !== 'undefined' ? body.platform : Prisma.skip,
        },
      });

      await this.eventsNotificationsService.sendEventUpdatedNotification(event, tx);

      return updatedEvent;
    });
  }

  public async deleteEvent(creatorId: string, eventId: string): Promise<EventCreatorResponse> {
    const event = await this.prisma.$.event.findFirst({
      select: { id: true, userId: true, title: true },
      where: { id: eventId, userId: creatorId, isDeleted: false },
    });

    if (!event) {
      throw new BadRequestException({ code: 'EVENT_NOT_FOUND' });
    }

    return await this.prisma.$.event.update({
      select: EventCreatorResponse.prismaSelect(),
      where: { id: event.id, isDeleted: false },
      data: { isDeleted: true },
    });
  }
}
