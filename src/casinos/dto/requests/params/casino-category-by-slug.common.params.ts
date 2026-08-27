import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString } from 'class-validator';

export class CasinoCategoryBySlugCommonParams {
  @ApiProperty({ type: 'string', required: true })
  @IsString()
  @Type(() => String)
  public readonly categorySlug!: string;
}
