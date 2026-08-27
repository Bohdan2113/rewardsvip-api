import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsUUID } from 'class-validator';

export class AddProductsToCategoryBody {
  @ApiProperty({
    description: 'Product Ids',
    type: 'array',
    nullable: false,
    required: true,
  })
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  @Type(() => String)
  public readonly productIds!: string[];
}
