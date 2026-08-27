import { PrismaService } from '@app/common';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, WalletType } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindWalletsUserQuery, FindWalletsUserQuerySort } from '../dto/requests/query/find-wallets.user.query';
import { WalletUserResponse } from '../dto/response/wallet.user.response';

@Injectable()
export class WalletsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findManyWallets(
    userId: string,
    query: FindWalletsUserQuery,
  ): Promise<PaginatedResponseShape<WalletUserResponse>> {
    const search: Prisma.WalletWhereInput[] = [
      { store: { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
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
    ];

    const where: Prisma.WalletFindManyArgs['where'] = {
      userId: userId,
      OR: query.search ? search : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      store: {
        id: { in: query.storeIds ?? Prisma.skip },
        AND: [
          { owner: query.creatorIds ? { id: { in: query.creatorIds } } : Prisma.skip },
          { owner: query.creatorUsernames ? { username: { in: query.creatorUsernames } } : Prisma.skip },
          { owner: query.creatorSlugs ? { settings: { siteSlug: { in: query.creatorSlugs } } } : Prisma.skip },
        ],
      },
    };

    const order: Record<FindWalletsUserQuerySort, Prisma.WalletOrderByWithRelationInput> = {
      [FindWalletsUserQuerySort.ID]: { id: query.sortOrder },
      [FindWalletsUserQuerySort.BALANCE]: { balance: query.sortOrder },
      [FindWalletsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindWalletsUserQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return await this.prisma.$.wallet.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: WalletUserResponse.prismaSelect() },
    );
  }

  public async findOneWallet(userId: string, walletId: string): Promise<WalletUserResponse> {
    const wallet = await this.prisma.$.wallet.findUnique({
      where: { id: walletId, userId: userId },
      select: WalletUserResponse.prismaSelect(),
    });

    if (!wallet) {
      throw new BadRequestException({ code: 'WALLET_NOT_FOUND' });
    }

    return wallet;
  }

  public async createUserWallets(userId: string, storeId: string, tx: PrismaTransaction) {
    const walletTypes = [WalletType.WAGER, WalletType.TIME_BASED, WalletType.STREAMER] as const;

    const [_, __, streamer] = await Promise.all(
      walletTypes.map((type) =>
        tx.wallet.upsert({
          select: { id: true },
          where: { userId_storeId_type: { userId, storeId, type } },
          update: {},
          create: {
            userId,
            storeId,
            type,
          },
        }),
      ),
    );

    return streamer;
  }
}
