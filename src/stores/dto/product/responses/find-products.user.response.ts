import { Prisma, ProductStatus } from '@app/common/prisma/.generated/client';
import { ProductType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreUsersShortResponse } from 'src/stores/dto/store-manage/responses/find-store-short.user.response';

export class StoreProductPublicResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly price!: Decimal;

  @ApiProperty({ enum: ProductStatus })
  @Expose()
  public readonly status!: ProductStatus;

  @ApiProperty({ enum: ProductType })
  @Expose()
  public readonly type!: ProductType;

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

  @ApiProperty({
    description: 'The store short info',
    type: () => StoreUsersShortResponse,
  })
  @Type(() => StoreUsersShortResponse)
  @Expose()
  public readonly store!: StoreUsersShortResponse;

  static prismaSelect(userId?: string) {
    return {
      id: true,
      slug: true,
      status: true,
      type: true,
      price: true,
      rarity: true,
      productName: true,
      productImage: true,
      description: true,
      store: { select: StoreUsersShortResponse.prismaSelect() },
    } satisfies Prisma.StoreProductSelect;
  }
}
