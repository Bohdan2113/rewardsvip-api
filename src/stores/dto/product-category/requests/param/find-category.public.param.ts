import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class FindCategoryParam {
  @ApiProperty({
    description: 'Store slug',
    example: 'global-store',
  })
  @Length(1, 200)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly storeSlug!: string;
}
