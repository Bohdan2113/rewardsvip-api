import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { BaseFindProductsQuery } from './base-find-products.query';

export enum FindStoreProductsCreatorQuerySort {
  ID = 'ID',
  NAME = 'NAME',
  PRICE = 'PRICE',
  CREATED_AT = 'CREATED_AT',
}

export class FindStoreProductsCreatorQuery extends BaseFindProductsQuery {
  @ApiProperty({
    example: 1,
    isArray: true,
    required: false,
  })
  @IsUUID('all', { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly categoryId?: string[];

  @ApiProperty({
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;

  @ApiProperty({
    enum: FindStoreProductsCreatorQuerySort,
    required: false,
    default: FindStoreProductsCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindStoreProductsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStoreProductsCreatorQuerySort = FindStoreProductsCreatorQuerySort.CREATED_AT;

  @ApiProperty({
    enum: SortOrder,
    required: false,
    default: SortOrder.desc,
  })
  @IsEnum(SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: SortOrder = SortOrder.desc;
}
