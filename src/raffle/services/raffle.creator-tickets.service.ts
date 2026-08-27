import { Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src/prisma';
import {
  FindRaffleTicketsUserQuery,
  FindRaffleTicketsUserQuerySort,
} from '../dto/requests/query/find-raffle-tickets.user.query';
import { RaffleTicketUserResponse } from '../dto/responses/users/find-tickets-raffle-user.response';

@Injectable()
export class RaffleCreatorTicketsService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllTickets(
    userId: string,
    creatorId: string,
    query: FindRaffleTicketsUserQuery,
  ): Promise<PaginatedResponseShape<RaffleTicketUserResponse>> {
    const search: Prisma.RaffleTicketWhereInput[] = [
      { raffle: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.RaffleTicketFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      userId,
      isWinner: query.isWinner ?? Prisma.skip,
      raffle: {
        ownerId: creatorId,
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
}
