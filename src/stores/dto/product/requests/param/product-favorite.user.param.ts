import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class ProductFavoriteUserParam {
  @ApiProperty({
    description: 'Store product ID',
    type: 'string',
    format: 'uuid',
    example: 1,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly productId!: string;
}
