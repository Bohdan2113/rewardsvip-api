import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { FindStoreProductsPublicQuery } from './find-products.public.query';

export class FindStoreProductsUserQuery extends FindStoreProductsPublicQuery {
  @ApiProperty({
    description: 'Filter products by favorite status of the current user',
    type: 'boolean',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isFavorite?: boolean;
}
