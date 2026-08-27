import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class FindStoreSlugDto {
  @ApiProperty({
    description: 'Store slug',
    example: 'global-store',
  })
  @Length(1, 200)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly slug!: string;
}
