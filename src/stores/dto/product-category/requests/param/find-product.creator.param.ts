import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class FindProductSlugDto {
  @ApiProperty({
    example: 'blue-widget-3000-FZoj5S',
    description: 'The URL-friendly slug of the product',
  })
  @Type(() => String)
  @IsString()
  @IsNotEmpty()
  public readonly slug!: string;
}
