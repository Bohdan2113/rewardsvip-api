import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import {
  SupportTicketMessageRole,
  SupportTicketType,
  UserRole,
} from '../../../libs/common/src/prisma/.generated/enums';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { CreateSupportTicketMessageCommonBody } from '../dto/requests/body/create-support-ticket-message.common.body';
import { CreateSupportTicketUserBody } from '../dto/requests/body/create-support-ticket.user.body';
import {
  FindSupportTicketsMessagesUserQuery,
  FindSupportTicketsMessagesUserQuerySort,
} from '../dto/requests/query/find-support-tickets-message.user.query';
import {
  FindSupportTicketsUserQuery,
  FindSupportTicketsUserQuerySort,
} from '../dto/requests/query/find-support-tickets.user.query';
import { SupportTicketMessageUserResponse } from '../dto/responses/support-ticket-message.user.response';
import { SupportTicketUserResponse } from '../dto/responses/support-ticket.user.response';
import { SupportTicketsNotificationsService } from './support-tickets.notifications.service';

@Injectable()
export class SupportTicketsUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly webSockets: WebSocketsGateway,
    private readonly ticketsNotifications: SupportTicketsNotificationsService,
  ) {}

  public async findTickets(
    userId: string,
    query: FindSupportTicketsUserQuery,
  ): Promise<PaginatedResponseShape<SupportTicketUserResponse>> {
    const search: Prisma.SupportTicketWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { creator: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.SupportTicketFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,

      userId: userId,
      type: { in: query.types ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      creatorId: { in: query.creatorIds ?? Prisma.skip },

      messages:
        typeof query.isRead === 'boolean'
          ? {
              every: query.isRead ? { isRead: true, role: SupportTicketMessageRole.RESPONDER } : Prisma.skip,
              some: !query.isRead ? { isRead: false, role: SupportTicketMessageRole.RESPONDER } : Prisma.skip,
            }
          : Prisma.skip,
    };

    const order: Record<typeof query.sort, Prisma.SupportTicketOrderByWithRelationInput> = {
      [FindSupportTicketsUserQuerySort.ID]: { id: query.sortOrder },
      [FindSupportTicketsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindSupportTicketsUserQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindSupportTicketsUserQuerySort.TITLE]: { title: query.sortOrder },
      [FindSupportTicketsUserQuerySort.STATUS]: { status: query.sortOrder },
      [FindSupportTicketsUserQuerySort.USERNAME]: { user: { username: query.sortOrder } },
    };

    const [total, data] = await Promise.all([
      this.prisma.$.supportTicket.count({ where }),
      this.prisma.$.supportTicket.findMany({
        select: SupportTicketUserResponse.prismaSelect(),
        orderBy: order[query.sort],
        skip: query.skip,
        take: query.take,
        where: where,
      }),
    ]);

    return { data, total };
  }

  public async findTicket(userId: string, supportTicketId: string): Promise<SupportTicketUserResponse> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: SupportTicketUserResponse.prismaSelect(),
      where: { userId, id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    return ticket;
  }

  public async createTicket(
    userId: string,
    body: CreateSupportTicketUserBody,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<SupportTicketUserResponse> {
    if (body.creatorId) {
      const subscription = await this.prisma.$.subscription.findFirst({
        select: { id: true },
        where: { subscriberId: userId, subscribedToId: body.creatorId },
      });

      if (!subscription) {
        throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
      }
    }

    if (body.categoryId) {
      const category = await this.prisma.$.supportTicketCategory.findUnique({
        select: { id: true },
        where: { id: body.categoryId, OR: [{ creatorId: body.creatorId ?? null }, { default: { not: null } }] },
      });

      if (!category) {
        throw new BadRequestException({ code: 'SUPPORT_TICKETS_CATEGORY_NOT_FOUND' });
      }
    }

    const ticket = await tx.supportTicket.create({
      select: SupportTicketUserResponse.prismaSelect(),
      data: {
        userId,
        title: body.title,
        creatorId: body.creatorId ?? Prisma.skip,
        categoryId: body.categoryId ?? Prisma.skip,
        type: body.creatorId ? SupportTicketType.CREATOR : SupportTicketType.GLOBAL,
        messages: { create: { senderId: userId, message: body.message, role: SupportTicketMessageRole.INITIATOR } },
      },
    });

    if (!ticket.creatorId) {
      this.webSockets.sendToUsers([ticket.userId], WebSocketEvent.SUPPORT_TICKET_CREATED, ticket);
      this.webSockets.sendToRoles([UserRole.ADMIN], WebSocketEvent.SUPPORT_TICKET_CREATED, ticket);
    } else {
      this.webSockets.sendToUsers([ticket.userId], WebSocketEvent.SUPPORT_TICKET_CREATED, ticket);
      this.webSockets.sendToUsers([ticket.creatorId], WebSocketEvent.SUPPORT_TICKET_CREATED, ticket);
    }

    await this.ticketsNotifications.notifyOnNewTicket(ticket, tx);

    return ticket;
  }

  public async findTicketMessages(
    userId: string,
    supportTicketId: string,
    query: FindSupportTicketsMessagesUserQuery,
  ): Promise<SupportTicketMessageUserResponse[]> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: { id: true, userId: true, creatorId: true },
      where: { userId, id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    const search: Prisma.SupportTicketMessageWhereInput[] = [
      { message: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.SupportTicketMessageFindManyArgs['where'] = {
      isRead: query.isRead ?? Prisma.skip,
      ticket: { id: supportTicketId, userId },
      OR: query.search ? search : Prisma.skip,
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
      where: { ticketId: supportTicketId, role: SupportTicketMessageRole.RESPONDER },
    });

    return messages;
  }

  public async createTicketMessage(
    userId: string,
    supportTicketId: string,
    body: CreateSupportTicketMessageCommonBody,
  ): Promise<SupportTicketMessageUserResponse> {
    const ticket = await this.prisma.$.supportTicket.findUnique({
      select: { id: true, userId: true, creatorId: true },
      where: { userId, id: supportTicketId },
    });

    if (!ticket) {
      throw new BadRequestException({ code: 'SUPPORT_TICKET_NOT_FOUND' });
    }

    if (body.repliedMessageId) {
      const repliedMessage = await this.prisma.$.supportTicketMessage.findFirst({
        select: { id: true },
        where: { id: body.repliedMessageId, ticketId: ticket.id },
      });

      if (!repliedMessage) {
        throw new BadRequestException({ code: 'SUPPORT_TICKET_REPLIED_MESSAGE_NOT_FOUND' });
      }
    }

    const message = await this.prisma.$.supportTicketMessage.create({
      select: SupportTicketMessageUserResponse.prismaSelect(),
      data: {
        ticketId: ticket.id,
        senderId: userId,
        message: body.message,
        role: SupportTicketMessageRole.INITIATOR,
        repliedMessageId: body.repliedMessageId ?? Prisma.skip,
        imageUrl: body.image ? await this.filesService.uploadFile(FileType.TICKET, body.image) : Prisma.skip,
      },
    });

    await this.prisma.$.supportTicketMessage.updateMany({
      data: { isRead: true },
      where: { ticketId: supportTicketId, role: SupportTicketMessageRole.RESPONDER },
    });

    if (!ticket.creatorId) {
      this.webSockets.sendToUsers([ticket.userId], WebSocketEvent.SUPPORT_TICKET_MESSAGED, message);
      this.webSockets.sendToRoles([UserRole.ADMIN], WebSocketEvent.SUPPORT_TICKET_MESSAGED, message);
    } else {
      this.webSockets.sendToUsers([ticket.userId], WebSocketEvent.SUPPORT_TICKET_MESSAGED, message);
      this.webSockets.sendToUsers([ticket.creatorId], WebSocketEvent.SUPPORT_TICKET_MESSAGED, message);
    }

    return message;
  }
}
