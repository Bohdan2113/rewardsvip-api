import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import {
  RaffleStatus,
  RaffleTypes,
  ProductStatus,
  StoreStatus,
  TransactionTag,
  TransactionType,
  UserRole,
  WalletType,
} from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { StoreProductShortResponse } from 'src/stores/dto/product/responses/find-products-system.user.response';
import { TransactionCommonService } from 'src/transactions/services/transaction.common.service';
import { JoinRaffleBody } from '../dto/requests/body/join-raffle-user.body';
import { FindRaffleParam } from '../dto/requests/params/find-raffle.user.param';
import { FindRaffleUserQuerySort, FindStoreRaffleUserQuery } from '../dto/requests/query/find-raffle.user.query';

import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { MurLock } from 'murlock';
import { UserEntriesByRaffle } from '../dto/contracts/raffle-user-entries.contract';
import { StoreRaffleAllUserResponse } from '../dto/responses/users/find-raffle-all.user.response';
import { StoreRaffleUserResponse } from '../dto/responses/users/find-raffle.user.response';
import { RaffleWinTicketResponse } from '../dto/responses/users/win-tickets-raffle-user.response';

@Injectable()
export class RaffleUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  private async getUserEntriesStats(
    raffleIds: string[],
    userId?: string,
  ): Promise<{ byRaffle: UserEntriesByRaffle; total: number }> {
    if (!userId || raffleIds.length === 0) {
      return { byRaffle: {}, total: 0 };
    }

    const grouped = await this.prisma.$.raffleTicket.groupBy({
      by: ['raffleId'],
      where: { userId, raffleId: { in: raffleIds } },
      _count: { _all: true },
    });

    let total = 0;
    const byRaffle: UserEntriesByRaffle = {};

    for (const { raffleId, _count } of grouped) {
      const count = _count._all;
      byRaffle[raffleId] = count;
      total += count;
    }

    return { byRaffle, total };
  }

  private async getEntriesByUsersForRaffle(raffleId: string, userIds: string[]): Promise<UserEntriesByRaffle> {
    if (!raffleId || userIds.length === 0) return {};

    const grouped = await this.prisma.$.raffleTicket.groupBy({
      by: ['userId'],
      where: { raffleId, userId: { in: userIds } },
      _count: { _all: true },
    });

    return Object.fromEntries(grouped.map((g) => [g.userId, g._count._all]));
  }

  @MurLock(5000, 'raffle-join', 'user.id', 'params.storeSlug', 'params.raffleSlug')
  public async joinRaffle(user: Express.User, params: FindRaffleParam, dto: JoinRaffleBody) {
    const raffle = await this.prisma.$.storeRaffle.findFirst({
      include: { _count: { select: { raffleTicket: true } } },
      where: {
        slug: params.raffleSlug,
        startAt: { lte: DateTime.now().toJSDate() },
        endAt: { gt: DateTime.now().toJSDate() },
        status: RaffleStatus.ACTIVE,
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
        prize: { isDeleted: false, status: ProductStatus.ACTIVE },
      },
    });

    if (!raffle) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    const walletMap: Record<RaffleTypes, WalletType> = {
      [RaffleTypes.GEM]: WalletType.STREAMER,
      [RaffleTypes.TIME_BASED]: WalletType.TIME_BASED,
      [RaffleTypes.WAGER]: WalletType.WAGER,
    };

    const [wallet, streamerWallet] = await Promise.all([
      this.prisma.$.wallet.findFirst({
        where: { userId: user.id, storeId: raffle.storeId, type: walletMap[raffle.type] },
        select: { id: true, balance: true },
      }),
      this.prisma.$.wallet.findFirst({
        where: { userId: user.id, storeId: raffle.storeId, type: WalletType.STREAMER },
        select: { id: true, balance: true },
      }),
    ]);

    return this.prisma.$.$transaction(
      async (tx: PrismaTransaction) => {
        if (!wallet || !streamerWallet) {
          throw new BadRequestException({ code: 'WALLET_NOT_FOUND' });
        }

        const [currentEntries, currentUserTickets] = await Promise.all([
          tx.raffleTicket.count({ where: { raffleId: raffle.id } }),
          tx.raffleTicket.count({ where: { userId: user.id, raffleId: raffle.id } }),
        ]);

        const totalAmount = new Decimal(dto.ticketsNumber).mul(raffle.entryCost);

        if (wallet.balance.lessThan(totalAmount)) {
          throw new BadRequestException({ code: 'WALLET_INSUFFICIENT_BALANCE' });
        }
        if (raffle.maxEntries && dto.ticketsNumber + currentEntries > raffle.maxEntries) {
          throw new BadRequestException({ code: 'RAFFLE_MAX_ENTRIES' });
        }
        if (raffle.maxEntriesPerUser && dto.ticketsNumber + currentUserTickets > raffle.maxEntriesPerUser) {
          throw new BadRequestException({ code: 'RAFFLE_MAX_ENTRIES_PER_USER' });
        }
        if (raffle.minEntriesLevel && user.experienceLevel < raffle.minEntriesLevel) {
          throw new BadRequestException({ code: 'RAFFLE_MIN_ENTRY_LEVEL' });
        }

        const tickets = await tx.raffleTicket.createManyAndReturn({
          select: { ticketNumber: true },
          data: Array.from({ length: dto.ticketsNumber }, (_, index) => ({
            userId: user.id,
            raffleId: raffle.id,
            ticketNumber: currentEntries + 1 + index,
          })),
        });

        await this.transactionsService.createWalletTransaction(
          {
            raffleId: raffle.id,
            type: TransactionType.DEBIT,
            tag: TransactionTag.RAFFLE,
            amount:
              !raffle.additionalGemsEntryCost || wallet.balance.greaterThanOrEqualTo(totalAmount)
                ? new Decimal(dto.ticketsNumber).mul(raffle.entryCost)
                : new Decimal(dto.ticketsNumber).mul(raffle.additionalGemsEntryCost),
          },
          !raffle.additionalGemsEntryCost || wallet.balance.greaterThanOrEqualTo(totalAmount)
            ? { userId: user.id, storeId: raffle.storeId, type: walletMap[raffle.type] }
            : { userId: user.id, storeId: raffle.storeId, type: WalletType.STREAMER },
          tx,
        );

        return { success: true, issuedTicketNumbers: tickets.map((t) => t.ticketNumber) };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  public async findAllRaffles(
    storeSlug: string,
    query: FindStoreRaffleUserQuery,
    userId: string,
  ): Promise<PaginatedResponseShape<StoreRaffleAllUserResponse>> {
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
        select: StoreRaffleAllUserResponse.prismaSelect(),
      },
    );

    const raffleIds = data.map((r) => r.id);
    const { byRaffle: userEntriesByRaffle } = await this.getUserEntriesStats(raffleIds, userId);

    return {
      data: data.map(({ _count, raffleTicket, ...rest }) => ({
        ...rest,
        entries: _count.raffleTicket,
        winTickets: raffleTicket,
        userEntries: userEntriesByRaffle[rest.id] ?? 0,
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
