import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ToggleFavoriteResponse {
  @ApiProperty({
    description: 'Whether the product is now favorited',
    type: 'boolean',
    example: true,
  })
  @Expose()
  public readonly isFavorite!: boolean;
}
