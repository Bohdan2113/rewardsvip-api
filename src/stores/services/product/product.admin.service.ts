import { PrismaService, slugGenerate } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { InventoryItemSource, OrderStatus, ProductUsage, WalletType } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { StoresNotificationsService } from 'src/stores/services/stores.notifications.service';
import { CreateProductBody } from '../../dto/product/requests/body/add-product-base.body';
import { UpdateProductBody } from '../../dto/product/requests/body/update-product.body';
import {
  FindStoreProductsAdminQuery,
  FindStoreProductsAdminQuerySort,
} from '../../dto/product/requests/query/find-products.admin.query';
import { StoreProductAdminResponse } from '../../dto/product/responses/find-products.admin.response';
import { ProductStatisticCreatorResponse } from '../../dto/product/responses/product-statistic.creator.response';
@Injectable()
export class ProductsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly storesNotificationsService: StoresNotificationsService,
  ) {}

  private async uploadProductFile(productImage: Express.Multer.File): Promise<string> {
    return await this.filesService.uploadFile(FileType.PRODUCT, productImage);
  }

  private async createProduct(data: CreateProductBody, storeId: string) {
    const isDuplicate = await this.prisma.$.storeProduct.findFirst({
      select: { id: true },
      where: { storeId, slug: slugGenerate({ name: data.productName }) },
    });

    if (isDuplicate) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_HAS_DUPLICATE' });
    }

    if (data.categoryId) {
      const category = await this.prisma.$.storeCategory.findFirst({
        select: { id: true },
        where: { storeId, id: data.categoryId },
      });

      if (!category) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
      }
    }

    const productImage = data.productImage ? await this.uploadProductFile(data.productImage) : Prisma.skip;

    return await this.prisma.$.$transaction(async (tx) => {
      const created = await tx.storeProduct.create({
        select: StoreProductAdminResponse.prismaSelect(),
        data: {
          productName: data.productName ?? Prisma.skip,
          description: data.description ?? Prisma.skip,
          price: data.price ?? Prisma.skip,
          status: data.status ?? Prisma.skip,
          type: data.type ?? Prisma.skip,
          rarity: data.rarity ?? Prisma.skip,
          usages: data.usages ?? Prisma.skip,
          createdAt: data.createdAt ?? Prisma.skip,
          slug: slugGenerate({ name: data.productName }),
          categoryId: data.categoryId ?? Prisma.skip,
          productImage: productImage,
          storeId: storeId,
        },
      });

      if (created.usages.includes(ProductUsage.STORE)) {
        await this.storesNotificationsService.sendStoreItemAvailableNotification(created, tx);
      }

      return created;
    });
  }

  public async addProductGlobal(data: CreateProductBody) {
    const store = await this.prisma.$.store.findFirst({
      select: { id: true },
      where: { type: WalletType.GENERAL },
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    if (data.categoryId) {
      const category = await this.prisma.$.storeCategory.findUnique({
        select: { id: true },
        where: { id: data.categoryId, OR: [{ store: { type: WalletType.GENERAL } }, { default: { not: null } }] },
      });

      if (!category) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
      }
    }

    return this.createProduct(data, store.id);
  }

  public async addProductStreamer(id: string, data: CreateProductBody) {
    const store = await this.prisma.$.store.findFirst({
      select: { id: true },
      where: { id, type: WalletType.STREAMER },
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

    return this.createProduct(data, store.id);
  }

  public async findOneProduct(id: string) {
    const product = await this.prisma.$.storeProduct.findFirst({
      select: StoreProductAdminResponse.prismaSelect(),
      where: { id },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return product;
  }

  public async findOneProductStatistic(slug: string): Promise<ProductStatisticCreatorResponse> {
    const product = await this.prisma.$.storeProduct.findFirst({
      where: { slug: slug },
      select: { id: true },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    const [storeUsages, raffleUsages, lootboxUsages] = await Promise.all([
      this.prisma.$.inventoryItem.count({
        where: { storeProductId: product.id, source: InventoryItemSource.STORE },
      }),
      this.prisma.$.inventoryItem.count({
        where: { storeProductId: product.id, source: InventoryItemSource.RAFFLE },
      }),
      this.prisma.$.inventoryItem.count({
        where: { storeProductId: product.id, source: InventoryItemSource.LOOTBOX },
      }),
    ]);

    return {
      storeUsages: storeUsages,
      raffleUsages: raffleUsages,
      lootboxUsages: lootboxUsages,
    };
  }

  public async findAllStoreProducts(query: FindStoreProductsAdminQuery) {
    const search: Prisma.StoreProductWhereInput[] = [
      { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreProductFindManyArgs['where'] = {
      isDeleted: query.isDeleted ?? Prisma.skip,
      OR: query.search ? search : Prisma.skip,
      id: { in: query.includeIds ?? Prisma.skip },
      type: { in: query.type ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      usages: query.usages ? { hasSome: query.usages } : Prisma.skip,
      storeId: query.storeId ?? Prisma.skip,
      categoryId: { in: query.categoryId ?? Prisma.skip },
    };

    const order: Record<FindStoreProductsAdminQuerySort, Prisma.StoreProductOrderByWithRelationInput> = {
      [FindStoreProductsAdminQuerySort.ID]: { id: query.sortOrder },
      [FindStoreProductsAdminQuerySort.NAME]: { productName: query.sortOrder },
      [FindStoreProductsAdminQuerySort.PRICE]: { price: query.sortOrder },
      [FindStoreProductsAdminQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.storeProduct.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreProductAdminResponse.prismaSelect(),
      },
    );
  }

  public async updateProduct(id: string, data: UpdateProductBody) {
    const product = await this.prisma.$.storeProduct.findFirst({
      where: { id },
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
    });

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
        where: { id: data.categoryId, OR: [{ storeId: product.storeId }, { default: { not: null } }] },
      });

      if (!category) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
      }
    }

    const productImage = data.productImage ? await this.uploadProductFile(data.productImage) : Prisma.skip;

    return await this.prisma.$.storeProduct.update({
      select: StoreProductAdminResponse.prismaSelect(),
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
