import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class FindProductParam {
  @ApiProperty({
    description: 'Store slug',
    example: 'global-store',
  })
  @Length(1, 200)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly storeSlug!: string;

  @ApiProperty({
    description: 'Product slug',
    example: 'blue-widget',
  })
  @Length(1, 200)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly productSlug!: string;
}
