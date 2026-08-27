import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { StoreProductPublicResponse } from './find-products.user.response';
import { ProductFavoriteResponse } from './product-favorite.response';

export class StoreProductWithFavoriteUserResponse extends StoreProductPublicResponse {
  @ApiProperty({ example: false, type: 'boolean', required: true })
  @Expose()
  public readonly isFavorite!: boolean;

  static prismaSelect(userId: string) {
    return {
      ...StoreProductPublicResponse.prismaSelect(),
      favorites: { where: { userId: userId }, select: ProductFavoriteResponse.prismaSelect(), take: 1 },
    } satisfies Prisma.StoreProductSelect;
  }
}
