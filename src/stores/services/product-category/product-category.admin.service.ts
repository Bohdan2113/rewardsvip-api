import { Prisma } from '@app/common/prisma/.generated/client';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { AddProductsToCategoryBody } from 'src/stores/dto/product-category/requests/body/add-products-to-category.body';
import { CreateCategoryBody } from 'src/stores/dto/product-category/requests/body/create-category.body';
import { UpdateCategoryBody } from 'src/stores/dto/product-category/requests/body/update-category.body';
import { FindCategoryProductsQuery } from 'src/stores/dto/product-category/requests/query/find-category-products.query';
import { FindCategoryQuery } from 'src/stores/dto/product-category/requests/query/find-category.query';
import { CategoryProductCommonResponse } from 'src/stores/dto/product-category/responses/category-product.common.response';
import { StoreCategoryProductCountAdminResponse } from 'src/stores/dto/product-category/responses/find-category-product-count.admin.response';
import { StoreCategoryAdminResponse } from 'src/stores/dto/product-category/responses/find-category.admin.response';
import { PrismaService, slugGenerate } from '../../../../libs/common/src';

@Injectable()
export class ProductCategoryAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async createCategory(payload: CreateCategoryBody) {
    const generalStore = await this.prisma.$.store.findFirst({
      where: { type: WalletType.GENERAL },
      select: { id: true },
    });

    if (!generalStore) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const checkExisting = await this.prisma.$.storeCategory.findFirst({
      select: { id: true },
      where: {
        name: { equals: payload.name, mode: 'insensitive' },
        storeId: generalStore.id,
      },
    });

    if (checkExisting) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NAME_EXIST' });
    }

    const slug = slugGenerate({ name: payload.name.toLowerCase() });

    return await this.prisma.$.storeCategory.create({
      select: StoreCategoryAdminResponse.prismaSelect(),
      data: {
        ...payload,
        slug: slug,
        storeId: generalStore.id,
      },
    });
  }

  public async findAllCategory(
    query: FindCategoryQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountAdminResponse>> {
    const search: Prisma.StoreCategoryWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreCategoryFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      AND: {
        OR: [{ store: { type: WalletType.GENERAL } }, { default: { not: null } }],
        default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
      },
    };

    const { total, data } = await this.prisma.$.storeCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        select: StoreCategoryProductCountAdminResponse.prismaSelect(),
      },
    );

    return {
      data: data.map((category) => ({ ...category, productCount: category._count.products })),
      total,
    };
  }

  public async findAllCategoryProducts(categoryId: string, query: FindCategoryProductsQuery) {
    const search: Prisma.StoreProductWhereInput[] = [
      { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreProductFindManyArgs['where'] = {
      isDeleted: query.isDeleted ?? Prisma.skip,
      OR: query.search ? search : Prisma.skip,
      store: { type: WalletType.GENERAL },
      categoryId,
    };

    return await this.prisma.$.storeProduct.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        select: CategoryProductCommonResponse.prismaSelect(),
      },
    );
  }

  public async findAllProductsForCategory(categoryId: string, query: FindCategoryProductsQuery) {
    const category = await this.prisma.$.storeCategory.findFirst({
      select: { id: true, storeId: true },
      where: { id: categoryId, OR: [{ store: { type: WalletType.GENERAL } }, { default: { not: null } }] },
    });

    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    const search: Prisma.StoreProductWhereInput[] = [
      { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreProductFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      isDeleted: query.isDeleted ?? Prisma.skip,
      store: { type: WalletType.GENERAL },
      categoryId: categoryId,
    };

    return await this.prisma.$.storeProduct.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: { categoryId: { sort: SortOrder.asc } },
        select: CategoryProductCommonResponse.prismaSelect(),
      },
    );
  }

  public async addProductToCategory(categoryId: string, payload: AddProductsToCategoryBody) {
    const [store, category] = await Promise.all([
      this.prisma.$.store.findFirst({
        select: { id: true },
        where: { type: WalletType.GENERAL },
      }),
      this.prisma.$.storeCategory.findFirst({
        select: { id: true },
        where: { id: categoryId, OR: [{ store: { type: WalletType.GENERAL } }, { default: { not: null } }] },
      }),
    ]);

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }
    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const products = await tx.storeProduct.findMany({
        select: { id: true },
        where: { id: { in: payload.productIds }, categoryId: null, storeId: store.id, isDeleted: false },
      });

      return await tx.storeProduct.updateManyAndReturn({
        select: CategoryProductCommonResponse.prismaSelect(),
        where: { id: { in: products.map((product) => product.id) } },
        data: { categoryId: category.id },
      });
    });
  }

  public async updateCategory(categoryId: string, payload: UpdateCategoryBody) {
    const category = await this.prisma.$.storeCategory.findFirst({
      where: { id: categoryId, store: { type: WalletType.GENERAL }, default: null },
      select: { id: true, name: true, storeId: true, products: { select: { id: true } } },
    });

    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    if (payload.name && category.name.toLowerCase() !== payload.name.toLowerCase()) {
      const checkExisting = await this.prisma.$.storeCategory.findFirst({
        select: { id: true },
        where: { name: { equals: payload.name, mode: 'insensitive' }, storeId: category.storeId },
      });

      if (checkExisting) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NAME_EXIST' });
      }
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const slug = payload.name ? slugGenerate({ name: payload.name.toLowerCase() }) : null;

      return await tx.storeCategory.update({
        select: StoreCategoryAdminResponse.prismaSelect(),
        where: { id: category.id },
        data: {
          ...payload,
          slug: slug ?? Prisma.skip,
        },
      });
    });
  }

  public async deleteCategory(categoryId: string) {
    const category = await this.prisma.$.storeCategory.findFirst({
      where: { id: categoryId, store: { type: WalletType.GENERAL }, default: null },
      select: { id: true },
    });

    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    return await this.prisma.$.storeCategory.delete({
      where: { id: category.id },
      select: StoreCategoryAdminResponse.prismaSelect(),
    });
  }
}
