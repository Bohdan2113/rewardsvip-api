import { PrismaService } from '@app/common';
import { StoreStatus, UserRole, WalletType } from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Injectable } from '@nestjs/common';
import { StoreCategoryProductCountPublicResponse } from 'src/stores/dto/product-category/responses/find-category-product-count.public.response';

@Injectable()
export class ProductCategoryPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllGeneraStoreCategories(
    query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountPublicResponse>> {
    const { total, data } = await this.prisma.$.storeCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          OR: [{ store: { type: WalletType.GENERAL, status: StoreStatus.ACTIVE } }, { default: { not: null } }],
        },
        select: StoreCategoryProductCountPublicResponse.prismaSelect(),
      },
    );

    return {
      data: data.map((category) => ({ ...category, productCount: category._count.products })),
      total,
    };
  }

  public async findAllStoreCategories(
    storeSlug: string,
    query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountPublicResponse>> {
    const { total, data } = await this.prisma.$.storeCategory.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          OR: [
            {
              store: {
                slug: storeSlug,
                status: StoreStatus.ACTIVE,
                owner: {
                  roles: { has: UserRole.CREATOR },
                  isApproved: true,
                  isDeleted: false,
                  settings: { maintanceMode: false },
                },
              },
            },
            { default: { not: null } },
          ],
        },
        select: StoreCategoryProductCountPublicResponse.prismaSelect(storeSlug),
      },
    );

    return {
      data: data.map((category) => ({ ...category, productCount: category._count.products })),
      total,
    };
  }
}
