import { Prisma, RaffleStatus } from '@app/common/prisma/.generated/client';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src/prisma';
import {
  FindRaffleEntriesUserQuery,
  FindRaffleEntriesUserQuerySort,
} from '../dto/requests/query/find-raffle-entries.user.query';
import {
  FindRaffleTicketsUserQuery,
  FindRaffleTicketsUserQuerySort,
} from '../dto/requests/query/find-raffle-tickets.user.query';
import { RaffleTicketUserEntriesResponse } from '../dto/responses/users/find-enterance-raffle-user.response';
import { RaffleTicketUserResponse } from '../dto/responses/users/find-tickets-raffle-user.response';
import { RaffleUserAggregate } from '../dto/responses/users/stats-tickets-raffle-user.response';

@Injectable()
export class RaffleUserTicketsService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllTickets(
    userId: string,
    query: FindRaffleTicketsUserQuery,
  ): Promise<PaginatedResponseShape<RaffleTicketUserResponse>> {
    const search: Prisma.RaffleTicketWhereInput[] = [
      { raffle: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.RaffleTicketFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      isWinner: query.isWinner ?? Prisma.skip,
      userId: userId,
      raffle: {
        slug: query.slug ?? Prisma.skip,
        status: { in: query.status ?? Prisma.skip },
        store: { slug: query.storeSlug ?? Prisma.skip },
      },
    };

    const order: Record<FindRaffleTicketsUserQuerySort, Prisma.RaffleTicketOrderByWithRelationInput> = {
      [FindRaffleTicketsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindRaffleTicketsUserQuerySort.START_AT]: { raffle: { startAt: query.sortOrder } },
      [FindRaffleTicketsUserQuerySort.END_AT]: { raffle: { endAt: query.sortOrder } },
    };

    return await this.prisma.$.raffleTicket.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: RaffleTicketUserResponse.prismaSelect(),
      },
    );
  }

  public async findAllEntries(
    query: FindRaffleEntriesUserQuery,
    isWinner?: boolean,
  ): Promise<PaginatedResponseShape<RaffleTicketUserEntriesResponse>> {
    const raffleWhere: Prisma.StoreRaffleWhereInput = {
      slug: query.slug ?? Prisma.skip,
      store: query.storeSlug ? { slug: query.storeSlug } : Prisma.skip,
    };

    const raffleTicketsRel: Prisma.UserWhereInput['raffleTickets'] =
      isWinner === true
        ? { some: { raffle: raffleWhere, isWinner: true } }
        : isWinner === false
          ? {
              some: { raffle: raffleWhere },
              none: { raffle: raffleWhere, isWinner: true },
            }
          : { some: { raffle: raffleWhere } };

    const where: Prisma.UserFindManyArgs['where'] = {
      isDeleted: false,
      raffleTickets: raffleTicketsRel,
    };

    const order: Record<FindRaffleEntriesUserQuerySort, Prisma.UserOrderByWithRelationInput> = {
      [FindRaffleEntriesUserQuerySort.ENTRIES]: { raffleTickets: { _count: query.sortOrder } },
    };

    const { data, total } = await this.prisma.$.user.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: RaffleTicketUserEntriesResponse.prismaSelect(raffleWhere),
      },
    );

    return {
      data: data.map(({ _count, raffleTickets, ...rest }) => ({
        ...rest,
        entries: _count.raffleTickets,
        ticketNumbers: (raffleTickets ?? []).map((t) => t.ticketNumber),
      })),
      total,
    };
  }

  public async getUserRaffleAggregate(userId: string): Promise<RaffleUserAggregate> {
    const [totalEntries, activeEntries, winningTickets] = await Promise.all([
      this.prisma.$.raffleTicket.count({
        where: { userId },
      }),

      this.prisma.$.raffleTicket.count({
        where: { userId, raffle: { status: { not: RaffleStatus.FINISHED } } },
      }),

      this.prisma.$.raffleTicket.count({
        where: { userId, isWinner: true },
      }),
    ]);

    return { totalEntries, activeEntries, winningTickets };
  }
}
