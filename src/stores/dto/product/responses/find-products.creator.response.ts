import { Prisma, ProductStatus } from '@app/common/prisma/.generated/client';
import { ProductType, ProductUsage } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreCategoryCreatorResponse } from '../../product-category/responses/find-category.creator.response';

export class StoreProductCreatorResponse {
  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly categoryId!: string | null;

  @ApiProperty({ type: () => StoreCategoryCreatorResponse, required: true, nullable: true })
  @Type(() => StoreCategoryCreatorResponse)
  @Expose()
  public readonly category!: StoreCategoryCreatorResponse | null;

  @ApiProperty({
    enum: ProductStatus,
  })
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

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly price!: Decimal;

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

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly updatedAt!: Date;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      status: true,
      type: true,
      rarity: true,
      usages: true,
      price: true,
      categoryId: true,
      category: { select: StoreCategoryCreatorResponse.prismaSelect() },
      isDeleted: true,
      productName: true,
      productImage: true,
      description: true,
      createdAt: true,
      updatedAt: true,
    } satisfies Prisma.StoreProductSelect;
  }
}
