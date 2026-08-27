import { Prisma, ProductStatus, StoreStatus, UserRole } from '@app/common/prisma/.generated/client';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../libs/common/src';
import { FindProductParam } from '../../dto/product/requests/param/find-product.user.param';
import {
  FindStoreProductsPublicQuery,
  FindStoreProductsPublicQuerySort,
} from '../../dto/product/requests/query/find-products.public.query';
import { StoreProductPublicResponse } from '../../dto/product/responses/find-products.user.response';

@Injectable()
export class ProductsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllProducts(
    query: FindStoreProductsPublicQuery,
  ): Promise<PaginatedResponseShape<StoreProductPublicResponse>> {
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
    };

    const order: Record<FindStoreProductsPublicQuerySort, Prisma.StoreProductOrderByWithRelationInput> = {
      [FindStoreProductsPublicQuerySort.ID]: { id: query.sortOrder },
      [FindStoreProductsPublicQuerySort.NAME]: { productName: query.sortOrder },
      [FindStoreProductsPublicQuerySort.PRICE]: { price: query.sortOrder },
      [FindStoreProductsPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.storeProduct.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: StoreProductPublicResponse.prismaSelect(),
      },
    );
  }

  public async findOneProduct(data: FindProductParam): Promise<StoreProductPublicResponse> {
    const product = await this.prisma.$.storeProduct.findFirst({
      select: StoreProductPublicResponse.prismaSelect(),
      where: {
        slug: data.productSlug,
        isDeleted: false,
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
      },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return product;
  }
}
