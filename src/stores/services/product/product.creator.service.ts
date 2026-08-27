import { makeBaseSlug, PrismaService, slugGenerate } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { InventoryItemSource, OrderStatus, ProductUsage, WalletType } from '@app/common/prisma/.generated/enums';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { CreateProductBody } from '../../dto/product/requests/body/add-product-base.body';
import { UpdateProductBody } from '../../dto/product/requests/body/update-product.body';
import {
  FindStoreProductsCreatorQuery,
  FindStoreProductsCreatorQuerySort,
} from '../../dto/product/requests/query/find-products.creator.query';
import { StoreProductCreatorResponse } from '../../dto/product/responses/find-products.creator.response';
import { ProductStatisticCreatorResponse } from '../../dto/product/responses/product-statistic.creator.response';
import { StoresNotificationsService } from '../../services/stores.notifications.service';
@Injectable()
export class ProductsCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly storesNotificationsService: StoresNotificationsService,
  ) {}

  private async uploadProductFile(productImage: Express.Multer.File): Promise<string> {
    return await this.filesService.uploadFile(FileType.PRODUCT, productImage);
  }

  public async addCreatorProduct(ownerId: string, data: CreateProductBody) {
    const store = await this.prisma.$.store.findFirst({
      select: { id: true, owner: { select: { username: true, id: true } } },
      where: { ownerId, type: WalletType.STREAMER },
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    if (data.categoryId) {
      const category = await this.prisma.$.storeCategory.findUnique({
        select: { id: true },
        where: { id: data.categoryId, OR: [{ storeId: store.id }, { default: { not: null } }] },
      });

      if (!category) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
      }
    }

    const suffixes = await this.prisma.$.storeProduct.count({
      where: {
        store: { ownerId },
        OR: [
          { slug: { equals: `${makeBaseSlug(data.productName)}` } },
          { slug: { startsWith: `${makeBaseSlug(data.productName)}-` } },
        ],
      },
    });

    const productImage = data.productImage ? await this.uploadProductFile(data.productImage) : Prisma.skip;

    return await this.prisma.$.$transaction(async (tx) => {
      const created = await tx.storeProduct.create({
        select: StoreProductCreatorResponse.prismaSelect(),
        data: {
          storeId: store.id,
          productName: data.productName ?? Prisma.skip,
          description: data.description ?? Prisma.skip,
          createdAt: data.createdAt ?? Prisma.skip,
          price: data.price ?? Prisma.skip,
          status: data.status ?? Prisma.skip,
          type: data.type ?? Prisma.skip,
          rarity: data.rarity ?? Prisma.skip,
          usages: data.usages ?? Prisma.skip,
          categoryId: data.categoryId ?? Prisma.skip,
          slug: slugGenerate({ name: data.productName, suffix: suffixes }),
          productImage: data.productImage === null ? null : productImage,
        },
      });

      if (created.usages.includes(ProductUsage.STORE)) {
        await this.storesNotificationsService.sendStoreItemAvailableNotification(created, tx);
      }
      return created;
    });
  }

  public async findCreatorOneProduct(ownerId: string, slug: string) {
    const product = await this.prisma.$.storeProduct.findFirst({
      where: { slug: slug, store: { ownerId } },
      select: StoreProductCreatorResponse.prismaSelect(),
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return product;
  }

  public async findCreatorOneProductStatistic(ownerId: string, slug: string): Promise<ProductStatisticCreatorResponse> {
    const product = await this.prisma.$.storeProduct.findFirst({
      where: { slug: slug, store: { ownerId } },
      select: { id: true },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    const [storeUsages, raffleUsages, lootboxUsages] = await Promise.all([
      this.prisma.$.inventoryItem.aggregate({
        _count: true,
        where: { storeProductId: product.id, source: InventoryItemSource.STORE },
      }),
      this.prisma.$.inventoryItem.aggregate({
        _count: true,
        where: { storeProductId: product.id, source: InventoryItemSource.RAFFLE },
      }),
      this.prisma.$.inventoryItem.aggregate({
        _count: true,
        where: { storeProductId: product.id, source: InventoryItemSource.LOOTBOX },
      }),
    ]);

    return {
      storeUsages: storeUsages._count,
      raffleUsages: raffleUsages._count,
      lootboxUsages: lootboxUsages._count,
    };
  }

  public async findCreatorAllProducts(
    ownerId: string,
    query: FindStoreProductsCreatorQuery,
  ): Promise<PaginatedResponseShape<StoreProductCreatorResponse>> {
    const searchConditions: Prisma.StoreProductWhereInput[] = [
      { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreProductFindManyArgs['where'] = {
      OR: query.search ? searchConditions : Prisma.skip,
      id: { in: query.includeIds ?? Prisma.skip },
      isDeleted: query.isDeleted ?? Prisma.skip,
      categoryId: { in: query.categoryId ?? Prisma.skip },
      store: { ownerId },
      type: { in: query.type ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      usages: query.usages ? { hasSome: query.usages } : Prisma.skip,
    };

    const order: Record<FindStoreProductsCreatorQuerySort, Prisma.StoreProductOrderByWithRelationInput> = {
      [FindStoreProductsCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindStoreProductsCreatorQuerySort.NAME]: { productName: query.sortOrder },
      [FindStoreProductsCreatorQuerySort.PRICE]: { price: query.sortOrder },
      [FindStoreProductsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return this.prisma.$.storeProduct.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreProductCreatorResponse.prismaSelect(),
      },
    );
  }

  public async updateCreatorProduct(
    ownerId: string,
    slug: string,
    data: UpdateProductBody,
  ): Promise<StoreProductCreatorResponse> {
    const [store, product] = await Promise.all([
      this.prisma.$.store.findFirst({
        where: { ownerId, type: WalletType.STREAMER },
        select: { id: true },
      }),
      this.prisma.$.storeProduct.findFirst({
        where: { slug: slug, store: { ownerId } },
        select: {
          id: true,
          slug: true,
          storeId: true,
          _count: {
            select: {
              lootboxItems: true,
              productOrders: { where: { status: { in: [OrderStatus.PENDING] } } },
            },
          },
        },
      }),
    ]);

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }
    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    if (product._count.lootboxItems && data.isDeleted) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_CANT_DELETE_LOOTBOX' });
    }
    if (product._count.productOrders && data.isDeleted) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_CANT_DELETE_RAFFLE_OR_ORDER' });
    }
    if (product._count.lootboxItems) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_CANT_DELETE_LOOTBOX' });
    }
    if (product._count.productOrders) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_CANT_DELETE_RAFFLE_OR_ORDER' });
    }

    if (data.categoryId) {
      const category = await this.prisma.$.storeCategory.findUnique({
        select: { id: true },
        where: { id: data.categoryId, OR: [{ storeId: store.id }, { default: { not: null } }] },
      });

      if (!category) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
      }
    }

    const productImage = data.productImage ? await this.uploadProductFile(data.productImage) : Prisma.skip;

    return await this.prisma.$.storeProduct.update({
      select: StoreProductCreatorResponse.prismaSelect(),
      where: { id: product.id },
      data: {
        productName: data.productName ?? Prisma.skip,
        description: data.description ?? Prisma.skip,
        createdAt: data.createdAt ?? Prisma.skip,
        price: data.price ?? Prisma.skip,
        status: data.status ?? Prisma.skip,
        type: data.type ?? Prisma.skip,
        rarity: data.rarity ?? Prisma.skip,
        usages: data.usages ?? Prisma.skip,
        isDeleted: data.isDeleted ?? Prisma.skip,
        categoryId: typeof data.categoryId !== 'undefined' ? data.categoryId : Prisma.skip,
        slug: data.isDeleted ? slugGenerate({ name: product.slug, suffix: 4 }) : Prisma.skip,
        productImage: data.productImage === null ? null : productImage,
      },
    });
  }
}
