import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { booleanTransformer } from '../../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { CreateProductBody } from './add-product-base.body';

export class UpdateProductBody extends PartialType(CreateProductBody) {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;
}
