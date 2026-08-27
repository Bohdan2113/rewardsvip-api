import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { Injectable } from '@nestjs/common';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindTransactionsAdminQuery } from '../dto/query/find-transactions.admin.query';
import { FindTransactionsUserQuerySort } from '../dto/query/find-transactions.user.query';
import { TransactionCreatorResponse } from '../dto/responses/transaction.creator.response';

@Injectable()
export class TransactionAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllTransactions(
    query: FindTransactionsAdminQuery,
  ): Promise<PaginatedResponseShape<TransactionCreatorResponse>> {
    const search: Prisma.TransactionWhereInput[] = [
      { reason: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        wallet: {
          OR: [
            {
              user: {
                OR: [
                  { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
                  { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
                ],
              },
            },
            {
              store: {
                owner: {
                  OR: [
                    { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
                    { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
                  ],
                },
              },
            },
          ],
        },
      },
      {
        casinoWager: {
          OR: [
            { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { provider: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
      {
        inventoryItem: {
          OR: [
            { storeProduct: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
            { storeRaffle: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
      {
        leaderboardRecord: {
          OR: [
            { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { provider: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
      {
        lootboxOpenHistory: {
          OR: [
            { lootboxItem: { lootbox: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } } },
            { lootboxIdentity: { lootbox: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } } },
          ],
        },
      },
      {
        order: {
          OR: [
            { product: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
            { recipientEmail: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
          ],
        },
      },
      { raffle: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      {
        userChallengeProgress: {
          storeChallenge: {
            challengeTemplate: { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
          },
        },
      },
    ];

    const where: Prisma.TransactionFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      tag: { in: query.tag ?? Prisma.skip },
      type: { in: query.type ?? Prisma.skip },

      createdAt: {
        gte: query.fromDate ?? Prisma.skip,
        lte: query.toDate ?? Prisma.skip,
      },

      wallet: {
        userId: { in: query.userIds ?? Prisma.skip },
        type: { in: query.walletTypes ?? Prisma.skip },
        store: query.creatorIds ? { ownerId: { in: query.creatorIds ?? Prisma.skip } } : Prisma.skip,
      },

      raffle: query.raffleTypes ? { type: { in: query.raffleTypes ?? Prisma.skip } } : Prisma.skip,

      userChallengeProgress: query.challengeTypes
        ? { storeChallenge: { type: { in: query.challengeTypes ?? Prisma.skip } } }
        : Prisma.skip,

      inventoryItem:
        query.inventoryItemTypes || query.inventoryItemSources
          ? {
              source: { in: query.inventoryItemSources ?? Prisma.skip },
              storeProduct: { type: { in: query.inventoryItemTypes ?? Prisma.skip } },
            }
          : Prisma.skip,
    };

    const order: Record<FindTransactionsUserQuerySort, Prisma.TransactionOrderByWithRelationInput> = {
      [FindTransactionsUserQuerySort.ID]: { id: query.sortOrder },
      [FindTransactionsUserQuerySort.TAG]: { tag: query.sortOrder },
      [FindTransactionsUserQuerySort.TYPE]: { type: query.sortOrder },
      [FindTransactionsUserQuerySort.AMOUNT]: { amount: query.sortOrder },
      [FindTransactionsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindTransactionsUserQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return this.prisma.$.transaction.findManyWithCount(
      { skip: query.skip, take: query.take },
      { select: TransactionCreatorResponse.prismaSelect(), orderBy: order[query.sort], where: where },
    );
  }
}
