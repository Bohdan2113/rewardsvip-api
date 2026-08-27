import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ProductFavoriteResponse {
  @ApiProperty({
    description: 'User identity',
    type: 'string',
    format: 'uuid',
    example: 1,
  })
  @Expose()
  public readonly userId!: string;

  @ApiProperty({
    description: 'Favorite product',
    type: 'boolean',
    example: true,
  })
  @Expose()
  public readonly isFavorite!: boolean;

  static prismaSelect() {
    return {
      userId: true,
      isFavorite: true,
    } satisfies Prisma.StoreProductFavoriteSelect;
  }
}
