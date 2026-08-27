import { PrismaService, slugGenerate } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { AddProductsToCategoryBody } from 'src/stores/dto/product-category/requests/body/add-products-to-category.body';
import { CreateCategoryBody } from 'src/stores/dto/product-category/requests/body/create-category.body';
import { UpdateCategoryBody } from 'src/stores/dto/product-category/requests/body/update-category.body';
import { FindCategoryProductsQuery } from 'src/stores/dto/product-category/requests/query/find-category-products.query';
import { FindCategoryQuery } from 'src/stores/dto/product-category/requests/query/find-category.query';
import { CategoryProductCommonResponse } from 'src/stores/dto/product-category/responses/category-product.common.response';
import { StoreCategoryProductCountCreatorResponse } from 'src/stores/dto/product-category/responses/find-category-product-count.creator.response';
import { StoreCategoryCreatorResponse } from 'src/stores/dto/product-category/responses/find-category.creator.response';

@Injectable()
export class ProductCategoryCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async createCategory(user: Express.User, payload: CreateCategoryBody) {
    const checkExisting = await this.prisma.$.storeCategory.findFirst({
      select: { id: true },
      where: { name: { equals: payload.name, mode: 'insensitive' }, storeId: user.store!.id },
    });

    if (checkExisting) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NAME_EXIST' });
    }

    return await this.prisma.$.storeCategory.create({
      select: StoreCategoryCreatorResponse.prismaSelect(),
      data: {
        ...payload,
        storeId: user.store!.id,
        slug: slugGenerate({ name: payload.name.toLowerCase() }),
      },
    });
  }

  public async findAllCategory(
    user: Express.User,
    query: FindCategoryQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountCreatorResponse>> {
    const search: Prisma.StoreCategoryWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreCategoryFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      AND: {
        OR: [{ storeId: user.store!.id }, { default: { not: null } }],
        default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
      },
    };

    const { total, data } = await this.prisma.$.storeCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        select: StoreCategoryProductCountCreatorResponse.prismaSelect(),
      },
    );

    return {
      data: data.map((category) => ({ ...category, productCount: category._count.products })),
      total,
    };
  }

  public async findAllProductsForCategory(categoryId: string, user: Express.User, query: FindCategoryProductsQuery) {
    const category = await this.prisma.$.storeCategory.findFirst({
      select: { id: true },
      where: { id: categoryId, OR: [{ storeId: user.store!.id }, { default: { not: null } }] },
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
      categoryId: category.id,
      storeId: user.store!.id,
      isDeleted: query.isDeleted ?? Prisma.skip,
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

  public async addProductToCategory(categoryId: string, user: Express.User, payload: AddProductsToCategoryBody) {
    const category = await this.prisma.$.storeCategory.findFirst({
      select: { id: true },
      where: { id: categoryId, OR: [{ storeId: user.store!.id }, { default: { not: null } }] },
    });

    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const products = await tx.storeProduct.findMany({
        select: { id: true },
        where: { id: { in: payload.productIds }, categoryId: null, storeId: user.store!.id, isDeleted: false },
      });

      return await tx.storeProduct.updateManyAndReturn({
        select: CategoryProductCommonResponse.prismaSelect(),
        where: { id: { in: products.map((product) => product.id) } },
        data: { categoryId: category.id },
      });
    });
  }

  public async updateCategory(categoryId: string, user: Express.User, payload: UpdateCategoryBody) {
    const category = await this.prisma.$.storeCategory.findFirst({
      where: { id: categoryId, default: null, storeId: user.store!.id },
      select: { id: true, name: true, storeId: true, products: { select: { id: true } } },
    });

    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    if (payload.name && category.name.toLowerCase() !== payload.name.toLowerCase()) {
      const checkExisting = await this.prisma.$.storeCategory.findFirst({
        select: { id: true },
        where: {
          name: { equals: payload.name, mode: 'insensitive' },
          storeId: category.storeId,
        },
      });

      if (checkExisting) {
        throw new BadRequestException({ code: 'STORE_CATEGORY_NAME_EXIST' });
      }
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const slug = payload.name ? slugGenerate({ name: payload.name.toLowerCase() }) : null;

      return await tx.storeCategory.update({
        select: StoreCategoryCreatorResponse.prismaSelect(),
        where: { id: category.id },
        data: { ...payload, slug: slug ?? Prisma.skip },
      });
    });
  }

  public async deleteCategory(categoryId: string, user: Express.User) {
    const category = await this.prisma.$.storeCategory.findFirst({
      where: { id: categoryId, storeId: user.store!.id, default: null },
      select: { id: true },
    });

    if (!category) {
      throw new BadRequestException({ code: 'STORE_CATEGORY_NOT_FOUND' });
    }

    return await this.prisma.$.storeCategory.delete({
      where: { id: category.id },
      select: StoreCategoryCreatorResponse.prismaSelect(),
    });
  }
}
