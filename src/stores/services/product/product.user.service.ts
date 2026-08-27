import { Prisma } from '@app/common/prisma/.generated/client';
import {
  InventoryItemSource,
  ProductStatus,
  ProductUsage,
  StoreStatus,
  TransactionTag,
  TransactionType,
  UserRole,
  WalletType,
} from '@app/common/prisma/.generated/enums';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { StoreProductWithFavoriteUserResponse } from 'src/stores/dto/product/responses/find-products-with-favorite.user.response';
import { ProductFavoriteResponse } from 'src/stores/dto/product/responses/product-favorite.response';
import { PrismaService } from '../../../../libs/common/src';
import { TransactionCommonService } from '../../../transactions/services/transaction.common.service';
import { WebSocketEvent } from '../../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../../websockets/websockets.gateway';
import { BuyProductsUserBody } from '../../dto/product/requests/body/buy-products.user.body';
import { FindProductParam } from '../../dto/product/requests/param/find-product.user.param';
import { FindStoreProductsPublicQuerySort } from '../../dto/product/requests/query/find-products.public.query';
import { FindStoreProductsUserQuery } from '../../dto/product/requests/query/find-products.user.query';
import { ToggleFavoriteResponse } from '../../dto/product/responses/toggle-favorite.response';
@Injectable()
export class ProductsUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  @MurLock(5000, 'store-product-buy', 'userId', 'body.storeSlug', 'body.productSlug')
  public async buyProducts(userId: string, body: BuyProductsUserBody): Promise<void> {
    const product = await this.prisma.$.storeProduct.findFirst({
      select: { id: true, price: true, status: true, storeId: true },
      where: {
        isDeleted: false,
        slug: body.productSlug,
        status: ProductStatus.ACTIVE,
        store: {
          slug: body.storeSlug,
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
        usages: { has: ProductUsage.STORE },
      },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      const item = await tx.inventoryItem.create({
        select: { id: true },
        data: {
          userId: userId,
          price: product.price,
          storeProductId: product.id,
          source: InventoryItemSource.STORE,
        },
      });

      await this.transactionsService.createWalletTransaction(
        {
          tag: TransactionTag.STORE,
          type: TransactionType.DEBIT,
          inventoryItemId: item.id,
          amount: product.price,
        },
        { type: WalletType.STREAMER, userId: userId, storeId: product.storeId },
        tx,
      );
    });

    await this.websockets.sendToUser(userId, WebSocketEvent.INVENTORY_UPDATED);
  }

  public async findOneProductForUser(
    userId: string,
    data: FindProductParam,
  ): Promise<StoreProductWithFavoriteUserResponse> {
    const product = await this.prisma.$.storeProduct.findFirst({
      select: StoreProductWithFavoriteUserResponse.prismaSelect(userId),
      where: {
        slug: data.productSlug,
        status: ProductStatus.ACTIVE,
        store: {
          slug: data.storeSlug,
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
        isDeleted: false,
      },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return { ...product, isFavorite: this.isFavorite(userId, product.favorites) };
  }

  public async findAllProductsForUser(
    userId: string,
    query: FindStoreProductsUserQuery,
  ): Promise<PaginatedResponseShape<StoreProductWithFavoriteUserResponse>> {
    const search: Prisma.StoreProductWhereInput[] = [
      { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreProductFindManyArgs['where'] = {
      isDeleted: false,
      OR: query.search ? search : Prisma.skip,
      id: { in: query.includeIds ?? Prisma.skip },
      type: { in: query.type ?? Prisma.skip },
      store: {
        slug: query.storeSlug ?? Prisma.skip,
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
      status: ProductStatus.ACTIVE,
      usages: query.usages ? { hasSome: query.usages } : Prisma.skip,
      categoryId: query.categoryId ?? Prisma.skip,
      favorites:
        typeof query.isFavorite === 'boolean'
          ? query.isFavorite
            ? { some: { userId, isFavorite: true } }
            : { none: { userId, isFavorite: true } }
          : Prisma.skip,
    };

    const order: Record<FindStoreProductsPublicQuerySort, Prisma.StoreProductOrderByWithRelationInput> = {
      [FindStoreProductsPublicQuerySort.ID]: { id: query.sortOrder },
      [FindStoreProductsPublicQuerySort.NAME]: { productName: query.sortOrder },
      [FindStoreProductsPublicQuerySort.PRICE]: { price: query.sortOrder },
      [FindStoreProductsPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    const { data, total } = await this.prisma.$.storeProduct.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreProductWithFavoriteUserResponse.prismaSelect(userId),
      },
    );

    const withFavorite = data.map((item) => ({
      ...item,
      isFavorite: this.isFavorite(userId, item.favorites),
    }));

    return {
      data: withFavorite,
      total,
    };
  }

  public async toggleFavorite(userId: string, productId: string): Promise<ToggleFavoriteResponse> {
    const product = await this.prisma.$.storeProduct.findFirst({
      where: { id: productId, isDeleted: false },
      select: { id: true },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    const existingFavorite = await this.prisma.$.storeProductFavorite.findUnique({
      where: {
        storeProductId_userId: {
          storeProductId: productId,
          userId,
        },
      },
      select: { isFavorite: true },
    });

    const nextState = existingFavorite ? !existingFavorite.isFavorite : true;

    const favorite = await this.prisma.$.storeProductFavorite.upsert({
      where: {
        storeProductId_userId: {
          storeProductId: productId,
          userId,
        },
      },
      create: {
        storeProductId: productId,
        userId,
        isFavorite: nextState,
      },
      update: {
        isFavorite: nextState,
      },
      select: { isFavorite: true },
    });

    return { isFavorite: favorite.isFavorite };
  }

  public async clearAllFavorites(userId: string): Promise<number> {
    const result = await this.prisma.$.storeProductFavorite.updateMany({
      where: {
        userId,
        isFavorite: true,
      },
      data: {
        isFavorite: false,
      },
    });

    return result.count;
  }

  private isFavorite(userId: string, favorites: ProductFavoriteResponse[]): boolean {
    if (!Array.isArray(favorites) || favorites.length === 0) {
      return false;
    }

    const userFavorite = favorites.find((favorite) => favorite.userId === userId);

    if (!userFavorite) {
      return false;
    }

    return userFavorite.isFavorite;
  }
}
