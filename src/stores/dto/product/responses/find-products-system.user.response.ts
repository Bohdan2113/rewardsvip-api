import { Prisma } from '@app/common/prisma/.generated/client';
import { ProductStatus, ProductType, ProductUsage } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class StoreProductShortResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly price!: Decimal;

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

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly rarity?: string | null;

  @ApiProperty({ example: 'Blue Widget 3000' })
  @Expose()
  public readonly productName!: string;

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly productImage!: string | null;

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly description!: string | null;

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
    } satisfies Prisma.StoreProductSelect;
  }
}
