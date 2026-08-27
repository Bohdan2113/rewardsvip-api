import { trimTransformer } from '@app/common/shared/transformers/trim.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class CreateCategoryBody {
  @ApiProperty({
    description: 'Human-readable name of the category',
    example: 'Codes',
    type: 'string',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  @Transform(trimTransformer)
  public readonly name!: string;
}
