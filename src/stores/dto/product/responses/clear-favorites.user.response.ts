import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class ClearFavoritesUserResponse {
  @ApiProperty({
    description: 'Number of favorites that were cleared for the user',
    type: 'number',
  })
  @Expose()
  @Type(() => Number)
  public readonly cleared!: number;
}
