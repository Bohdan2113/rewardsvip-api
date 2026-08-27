import { BadRequestException, Injectable } from '@nestjs/common';

import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { DateTime } from 'luxon';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import {
  AdminPermission,
  StaffPermission,
  StaffStatus,
  SupportTicketMessageRole,
  SupportTicketStatus,
  SupportTicketType,
} from '../../../libs/common/src/prisma/.generated/enums';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { BulkUpdateSupportTicketsAdminBody } from '../dto/requests/body/bulk-update-support-tickets.admin.body';
import { CreateSupportTicketMessageCommonBody } from '../dto/requests/body/create-support-ticket-message.common.body';
import { CreateSupportTicketAdminBody } from '../dto/requests/body/create-support-ticket.admin.body';
import { UpdateSupportTicketAdminBody } from '../dto/requests/body/update-support-ticket.admin.body';
import {
  FindSupportTicketsMessagesUserQuery,
  FindSupportTicketsMessagesUserQuerySort,
} from '../dto/requests/query/find-support-tickets-message.user.query';
import { FindSupportTicketsMetadataCreatorQuery } from '../dto/requests/query/find-support-tickets-metadata.creator.query';
import {
  FindSupportTicketsCreatorQuery,
  FindSupportTicketsCreatorQuerySort,
} from '../dto/requests/query/find-support-tickets.creator.query';
import { SupportTicketMessageUserResponse } from '../dto/responses/support-ticket-message.user.response';
import { SupportTicketMetadataCreatorResponse } from '../dto/responses/support-ticket-metadata.creator.response';
import { SupportTicketAdminResponse } from '../dto/responses/support-ticket.admin.response';
import { SupportTicketCreatorResponse } from '../dto/responses/support-ticket.creator.response';
import { SupportTicketsNotificationsService } from './support-tickets.notifications.service';

@Injectable()
export class SupportTicketsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly webSockets: WebSocketsGateway,
    private readonly ticketsNotifications: SupportTicketsNotificationsService,
  ) {}

  public async getSupportTicketsMetadata(
    query: FindSupportTicketsMetadataCreatorQuery,
  ): Promise<SupportTicketMetadataCreatorResponse> {
    const [openTickets, progressTickets, resolvedTickets, avgTickets] = await Promise.all([
      this.prisma.$.supportTicket.count({
        where: {
          creatorId: null,
          type: SupportTicketType.GLOBAL,
          status: { in: [SupportTicketStatus.OPENED, SupportTicketStatus.REOPENED] },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.supportTicket.count({
        where: {
          creatorId: null,
          type: SupportTicketType.GLOBAL,
          status: SupportTicketStatus.IN_PROGRESS,
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.supportTicket.count({
        where: {
          creatorId: null,
          type: SupportTicketType.GLOBAL,
          status: SupportTicketStatus.RESOLVED,
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.supportTicket.findMany({
        take: 1000,
        orderBy: { createdAt: 'desc' },
        select: {
          createdAt: true,
          messages: {
            take: 1,
            select: { createdAt: true },
            orderBy: { createdAt: 'asc' },
            where: { role: SupportTicketMessageRole.RESPONDER },
          },
        },
        where: {
          creatorId: null,
          type: SupportTicketType.GLOBAL,
          messages: { some: { role: SupportTicketMessageRole.RESPONDER } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
    ]);

    const averageResponseTimes = avgTickets.map<number>((ticket) => {
      return DateTime.fromJSDate(ticket.messages[0].createdAt)
        .diff(DateTime.fromJSDate(ticket.createdAt), 'minutes')
        .as('minutes');
    });

    const averageResponseTimeMinutes = Decimal.sum(...averageResponseTimes, 0)
      .div(Decimal.max(averageResponseTimes.length, 1))
      .toNumber();

    return { openTickets, progressTickets, resolvedTickets, averageResponseTimeMinutes };
  }

  public async findTickets(
    query: FindSupportTicketsCreatorQuery,
  ): Promise<PaginatedResponseShape<SupportTicketAdminResponse>> {
    const search: Prisma.SupportTicketWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        user: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
      {
        creator: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
      {
        assignedStaff: {
          member: {
            username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' },
          },
        },
      },
      {
        assignedAdmin: {
          username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' },
        },
      },
    ];

    const where: Prisma.SupportTicketFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      userId: { in: query.userIds ?? Prisma.skip },
      assignedStaffId: { in: query.assignedStaffIds ?? Prisma.skip },
      type: { in: query.types ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      priority: { in: query.priorities ?? Prisma.skip },

      messages:
        typeof query.isRead === 'boolean'
          ? {
              every: query.isRead ? { isRead: true, role: SupportTicketMessageRole.INITIATOR } : Prisma.skip,
              some: !query.isRead ? { isRead: false, role: SupportTicketMessageRole.INITIATOR } : Prisma.skip,
            }
          : Prisma.skip,
    };

    const order: Record<typeof query.sort, Prisma.SupportTicketOrderByWithRelationInput> = {
      [FindSupportTicketsCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindSupportTicketsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindSupportTicketsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindSupportTicketsCreatorQuerySort.TITLE]: { title: query.sortOrder },
      [FindSupportTicketsCreatorQuerySort.STATUS]: { status: query.sortOrder },
      [FindSupportTicketsCreatorQuerySort.PRIORITY]: { creator: { username: query.sortOrder } },
      [FindSupportTicketsCreatorQuerySort.USERNAME]: { user: { username: query.sortOrder } },
    };

    const [total, data] = await Promise.all([
      this.prisma.$.supportTicket.count({ where }),
      this.prisma.$.supportTicket.findMany({
        select: SupportTicketAdminResponse.prismaSelect(),
        orderBy: order[query.sort],
        skip: query.skip,
        take: query.take,
        where: where,
      }),
    ]);

    return { data, total };
  }

  public async findTicket(supportTicketId: string): Promise<SupportTicketAdminResponse> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: SupportTicketAdminResponse.prismaSelect(),
      where: { creatorId: null, id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    return ticket;
  }

  public async createTicket(
    body: CreateSupportTicketAdminBody,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<SupportTicketAdminResponse> {
    if (body.categoryId) {
      const category = await tx.supportTicketCategory.findFirst({
        select: { id: true },
        where: { id: body.categoryId, OR: [{ creatorId: null }, { default: { not: null } }] },
      });

      if (!category) {
        throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
      }
    }

    const ticket = await tx.supportTicket.create({
      select: SupportTicketAdminResponse.prismaSelect(),
      data: {
        userId: body.userId,
        title: body.title,
        type: SupportTicketType.GLOBAL,
        categoryId: body.categoryId ?? Prisma.skip,
        messages: {
          create: {
            message: body.message,
            role: SupportTicketMessageRole.RESPONDER,
            sender: { connect: { username: 'System' } },
          },
        },
      },
    });

    this.webSockets.sendToUsers([ticket.userId], WebSocketEvent.SUPPORT_TICKET_CREATED, ticket);
    this.webSockets.sendToRoles([UserRole.ADMIN], WebSocketEvent.SUPPORT_TICKET_CREATED, ticket);

    await this.ticketsNotifications.notifyOnNewTicket(ticket, tx);

    return ticket;
  }

  public async updateTicket(
    supportTicketId: string,
    body: UpdateSupportTicketAdminBody,
  ): Promise<SupportTicketCreatorResponse> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: { id: true, title: true, assignedStaffId: true, assignedAdminId: true, creatorId: true },
      where: { id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    if (body.assignedStaffId && ticket.creatorId) {
      const staff = await this.prisma.$.staff.findFirst({
        select: { id: true },
        where: {
          memberId: body.assignedStaffId,
          creatorId: ticket.creatorId,
          status: StaffStatus.ACTIVE,
          permissions: { has: StaffPermission.TICKETS_MANAGEMENT },
        },
      });

      if (!staff) {
        throw new BadRequestException({ code: 'STAFF_NOT_FOUND' });
      }
    }

    if (body.assignedAdminId) {
      const admin = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: {
          id: body.assignedAdminId,
          roles: { has: UserRole.ADMIN },
          adminPermissions: { has: AdminPermission.TICKETS_MANAGEMENT },
        },
      });

      if (!admin) {
        throw new BadRequestException({ code: 'ROLE_NOT_PERMITTED' });
      }
    }

    return this.prisma.$.$transaction(async (tx: PrismaTransaction) => {
      const updated = await tx.supportTicket.update({
        select: SupportTicketCreatorResponse.prismaSelect(),
        where: { id: ticket.id },
        data: {
          status: body.status ?? Prisma.skip,
          notes: body.notes ?? Prisma.skip,
          priority: body.priority ?? Prisma.skip,
          assignedAdminId: typeof body.assignedAdminId !== 'undefined' ? body.assignedAdminId : Prisma.skip,
          assignedStaffId: typeof body.assignedStaffId !== 'undefined' ? body.assignedStaffId : Prisma.skip,
        },
      });

      if (ticket.assignedAdminId !== updated.assignedAdminId) {
        await this.ticketsNotifications.notifyOnAssignment(updated, tx);
      }

      return updated;
    });
  }

  public async findTicketMessages(
    supportTicketId: string,
    query: FindSupportTicketsMessagesUserQuery,
  ): Promise<SupportTicketMessageUserResponse[]> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: { id: true, userId: true, creatorId: true },
      where: { creatorId: null, id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    const search: Prisma.SupportTicketMessageWhereInput[] = [
      { message: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.SupportTicketMessageFindManyArgs['where'] = {
      isRead: query.isRead ?? Prisma.skip,
      OR: query.search ? search : Prisma.skip,
      ticket: { id: supportTicketId, creatorId: null },
    };

    const order: Record<typeof query.sort, Prisma.SupportTicketMessageOrderByWithRelationInput> = {
      [FindSupportTicketsMessagesUserQuerySort.ID]: { id: query.sortOrder },
      [FindSupportTicketsMessagesUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    const messages = await this.prisma.$.supportTicketMessage.findMany({
      select: SupportTicketMessageUserResponse.prismaSelect(),
      cursor: query.cursorMessageId ? { id: query.cursorMessageId } : Prisma.skip,
      orderBy: order[query.sort],
      take: query.take,
      where: where,
    });

    await this.prisma.$.supportTicketMessage.updateMany({
      data: { isRead: true },
      where: { ticketId: supportTicketId, role: SupportTicketMessageRole.INITIATOR },
    });

    return messages;
  }

  public async createTicketMessage(
    adminId: string,
    supportTicketId: string,
    body: CreateSupportTicketMessageCommonBody,
  ): Promise<SupportTicketMessageUserResponse> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: { id: true, userId: true, creatorId: true },
      where: { creatorId: null, id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    const message = await this.prisma.$.supportTicketMessage.create({
      select: SupportTicketMessageUserResponse.prismaSelect(),
      data: {
        ticketId: ticket.id,
        senderId: adminId,
        message: body.message,
        role: SupportTicketMessageRole.RESPONDER,
        repliedMessageId: body.repliedMessageId ?? Prisma.skip,
        imageUrl: body.image ? await this.filesService.uploadFile(FileType.TICKET, body.image) : Prisma.skip,
      },
    });

    await this.prisma.$.supportTicketMessage.updateMany({
      data: { isRead: true },
      where: { ticketId: supportTicketId, role: SupportTicketMessageRole.INITIATOR },
    });

    this.webSockets.sendToUsers([ticket.userId], WebSocketEvent.SUPPORT_TICKET_MESSAGED, message);
    this.webSockets.sendToRoles([UserRole.ADMIN], WebSocketEvent.SUPPORT_TICKET_MESSAGED, message);

    return message;
  }

  public async multipleUpdateTickets(body: BulkUpdateSupportTicketsAdminBody): Promise<SupportTicketAdminResponse[]> {
    return await this.prisma.$.$transaction(async (tx) => {
      await tx.supportTicket.updateMany({
        where: { id: { in: body.ticketIds } },
        data: {
          // TODO: check admin permission
          assignedAdminId: typeof body.assignedAdminId !== 'undefined' ? body.assignedAdminId : Prisma.skip,
          assignedStaffId: typeof body.assignedStaffId !== 'undefined' ? body.assignedStaffId : Prisma.skip,
          status: body.status ?? Prisma.skip,
          priority: body.priority ?? Prisma.skip,
        },
      });

      return await tx.supportTicket.findMany({
        select: SupportTicketAdminResponse.prismaSelect(),
        where: { id: { in: body.ticketIds } },
      });
    });
  }
}
