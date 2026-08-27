import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class CategoryProductCommonResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly categoryId!: string | null;

  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ example: 'Blue Widget 3000' })
  @Expose()
  public readonly productName!: string;

  @ApiProperty({ example: null, required: false })
  @Expose()
  public readonly productImage!: string | null;

  @ApiProperty({ example: false })
  @Expose()
  public readonly isDeleted!: boolean;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      productName: true,
      productImage: true,
      categoryId: true,
      isDeleted: true,
    } satisfies Prisma.StoreProductSelect;
  }
}
