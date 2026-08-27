import { Prisma, ProductStatus, ProductUsage, StoreStatus, UserRole } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreCategoryAdminResponse } from './find-category.admin.response';

export class StoreCategoryProductCountPublicResponse extends StoreCategoryAdminResponse {
  @ApiProperty({ example: 5, type: 'integer' })
  @Expose()
  @Type(() => Number)
  public readonly productCount!: number;

  static prismaSelect(storeSlug?: string) {
    return {
      ...StoreCategoryAdminResponse.prismaSelect(),
      _count: {
        select: {
          products: {
            where: {
              status: ProductStatus.ACTIVE,
              usages: { has: ProductUsage.STORE },
              isDeleted: false,
              store: {
                slug: storeSlug ?? Prisma.skip,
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
          },
        },
      },
    } satisfies Prisma.StoreCategorySelect;
  }
}
