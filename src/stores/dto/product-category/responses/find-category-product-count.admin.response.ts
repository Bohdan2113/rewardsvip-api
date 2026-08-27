import { Prisma, ProductUsage } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { StoreCategoryAdminResponse } from './find-category.admin.response';

export class StoreCategoryProductCountAdminResponse extends StoreCategoryAdminResponse {
  @ApiProperty({ example: 5, type: 'integer' })
  @Expose()
  public readonly productCount!: number;

  static prismaSelect(storeSlug?: string) {
    return {
      ...StoreCategoryAdminResponse.prismaSelect(),
      _count: {
        select: {
          products: {
            where: {
              store: { slug: storeSlug ?? Prisma.skip },
              usages: { has: ProductUsage.STORE },
              isDeleted: false,
            },
          },
        },
      },
    } satisfies Prisma.StoreCategorySelect;
  }
}
