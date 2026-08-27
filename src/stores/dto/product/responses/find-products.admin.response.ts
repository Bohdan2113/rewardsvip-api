import { Prisma, ProductStatus } from '@app/common/prisma/.generated/client';
import { ProductType, ProductUsage } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreAdminResponse } from 'src/stores/dto/store-manage/responses/find-stores.admin.response';
import { Decimal } from '../../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { StoreCategoryAdminResponse } from '../../product-category/responses/find-category.admin.response';

export class StoreProductAdminResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ enum: ProductStatus })
  @Expose()
  public readonly status!: ProductStatus;

  @ApiProperty({
    enum: ProductType,
  })
  @Expose()
  public readonly type!: ProductType;

  @ApiProperty({ enum: ProductUsage, isArray: true, required: true, nullable: false })
  @Expose()
  public readonly usages!: ProductUsage[];

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly price!: Decimal | null;

  @ApiProperty({ example: 'Blue Widget 3000' })
  @Expose()
  public readonly productName!: string;

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly productImage!: string | null;

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly rarity!: string | null;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly storeId!: string;

  @ApiProperty({ example: false, required: false })
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly categoryId!: string | null;

  @ApiProperty({ type: () => StoreCategoryAdminResponse, required: true, nullable: true })
  @Type(() => StoreCategoryAdminResponse)
  @Expose()
  public readonly category!: StoreCategoryAdminResponse | null;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly updatedAt!: Date;

  @ApiProperty({ type: () => StoreAdminResponse, required: true, nullable: false })
  @Type(() => StoreAdminResponse)
  @Expose()
  public readonly store!: StoreAdminResponse;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      status: true,
      type: true,
      price: true,
      rarity: true,
      usages: true,
      productName: true,
      productImage: true,
      description: true,
      storeId: true,
      categoryId: true,
      category: { select: StoreCategoryAdminResponse.prismaSelect() },
      isDeleted: true,
      createdAt: true,
      updatedAt: true,
      store: { select: StoreAdminResponse.prismaSelect() },
    } satisfies Prisma.StoreProductSelect;
  }
}
