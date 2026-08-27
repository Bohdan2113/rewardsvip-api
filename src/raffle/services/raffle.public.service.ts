import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ProductStatus, RaffleStatus, StoreStatus, UserRole } from '@app/common/prisma/.generated/enums';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { StoreProductShortResponse } from 'src/stores/dto/product/responses/find-products-system.user.response';
import { TransactionCommonService } from 'src/transactions/services/transaction.common.service';
import { FindRaffleParam } from '../dto/requests/params/find-raffle.user.param';
import { FindRaffleUserQuerySort, FindStoreRaffleUserQuery } from '../dto/requests/query/find-raffle.user.query';

import { UserEntriesByRaffle } from '../dto/contracts/raffle-user-entries.contract';
import { StoreRaffleAllPublicResponse } from '../dto/responses/users/find-raffle-all.public.response';
import { StoreRaffleUserResponse } from '../dto/responses/users/find-raffle.user.response';
import { RaffleWinTicketResponse } from '../dto/responses/users/win-tickets-raffle-user.response';

@Injectable()
export class RafflePublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  private async getEntriesByUsersForRaffle(raffleId: string, userIds: string[]): Promise<UserEntriesByRaffle> {
    if (!raffleId || userIds.length === 0) return {};

    const grouped = await this.prisma.$.raffleTicket.groupBy({
      by: ['userId'],
      where: { raffleId, userId: { in: userIds } },
      _count: { _all: true },
    });

    return Object.fromEntries(grouped.map((g) => [g.userId, g._count._all]));
  }

  public async findAllRaffles(
    storeSlug: string,
    query: FindStoreRaffleUserQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllPublicResponse>> {
    const search: Prisma.StoreRaffleWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreRaffleFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      status: { in: query.status ?? [RaffleStatus.ACTIVE, RaffleStatus.FINISHED] },
      type: { in: query.type ?? Prisma.skip },
      store: {
        slug: storeSlug,
        status: StoreStatus.ACTIVE,
        OR: [
          { ownerId: null },
          {
            owner: {
              roles: { has: UserRole.CREATOR },
              isApproved: true,
              isDeleted: false,
              settings: { maintanceMode: false },
            },
          },
        ],
      },
      prize: { isDeleted: false, status: ProductStatus.ACTIVE },
      AND: [
        {
          OR: [
            {
              status: RaffleStatus.ACTIVE,
              startAt: { lte: DateTime.now().toJSDate() },
              endAt: { gt: DateTime.now().toJSDate() },
            },
            { status: RaffleStatus.FINISHED, endAt: { lte: DateTime.now().toJSDate() } },
          ],
        },
      ],
    };

    const order: Record<FindRaffleUserQuerySort, Prisma.StoreRaffleOrderByWithRelationInput> = {
      [FindRaffleUserQuerySort.NAME]: { name: query.sortOrder },
      [FindRaffleUserQuerySort.START_AT]: { startAt: query.sortOrder },
      [FindRaffleUserQuerySort.END_AT]: { endAt: query.sortOrder },
    };

    const { data, total } = await this.prisma.$.storeRaffle.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreRaffleAllPublicResponse.prismaSelect(),
      },
    );

    return {
      data: data.map(({ _count, raffleTicket, ...rest }) => ({
        ...rest,
        entries: _count.raffleTicket,
        winTickets: raffleTicket,
      })),
      total,
    };
  }

  public async findOneRaffle(params: FindRaffleParam): Promise<StoreRaffleUserResponse> {
    const raffle = await this.prisma.$.storeRaffle.findFirst({
      where: {
        store: {
          slug: params.storeSlug,
          status: StoreStatus.ACTIVE,
          OR: [
            { ownerId: null },
            {
              owner: {
                roles: { has: UserRole.CREATOR },
                isApproved: true,
                isDeleted: false,
                settings: { maintanceMode: false },
              },
            },
          ],
        },
        slug: params.raffleSlug,
        status: { in: [RaffleStatus.ACTIVE, RaffleStatus.FINISHED] },
        prize: { isDeleted: false, status: ProductStatus.ACTIVE },
        OR: [
          {
            status: RaffleStatus.ACTIVE,
            startAt: { lte: DateTime.now().toJSDate() },
            endAt: { gt: DateTime.now().toJSDate() },
          },
          { status: RaffleStatus.FINISHED, endAt: { lte: DateTime.now().toJSDate() } },
        ],
      },
      select: StoreRaffleUserResponse.prismaSelect(),
    });

    if (!raffle) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    const { _count, prize, ...rest } = raffle;

    const [prizeProduct, rawWinTickets] = await Promise.all([
      this.prisma.$.storeProduct.findFirst({
        where: { id: prize.id },
        select: StoreProductShortResponse.prismaSelect(),
      }),
      this.prisma.$.raffleTicket.findMany({
        where: { raffleId: raffle.id, isWinner: true },
        select: RaffleWinTicketResponse.prismaSelect(),
      }),
    ]);

    let winTickets: RaffleWinTicketResponse[] = [];
    if (raffle.status === RaffleStatus.FINISHED && rawWinTickets.length) {
      const winnerUserIds = Array.from(new Set(rawWinTickets.map((t) => t.userId)));
      const entriesByUser = await this.getEntriesByUsersForRaffle(raffle.id, winnerUserIds);

      winTickets = rawWinTickets.map((t) => ({
        ...t,
        userEntries: entriesByUser[t.userId] ?? 0,
      }));
    }

    return {
      ...rest,
      entries: _count.raffleTicket,
      winTickets: raffle.status === RaffleStatus.FINISHED ? winTickets : [],
      ...(!raffle.hidePrize && prizeProduct ? { prize: prizeProduct } : {}),
    };
  }
}
