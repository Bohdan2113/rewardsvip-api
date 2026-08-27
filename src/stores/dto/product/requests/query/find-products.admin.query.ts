import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ProductStatus, ProductUsage } from '../../../../../../libs/common/src/prisma/.generated/enums';
import { arrayTransformer } from '../../../../../../libs/common/src/shared/transformers/array.transformer';
import { BaseFindProductsQuery } from './base-find-products.query';

export enum FindStoreProductsAdminQuerySort {
  ID = 'ID',
  NAME = 'NAME',
  PRICE = 'PRICE',
  CREATED_AT = 'CREATED_AT',
}

export class FindStoreProductsAdminQuery extends BaseFindProductsQuery {
  @ApiProperty({ enum: ProductUsage, isArray: true, required: false })
  @IsEnum(ProductUsage, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly usages?: ProductUsage[];

  @ApiProperty({ enum: ProductStatus, isArray: true, required: false })
  @IsEnum(ProductStatus, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly statuses?: ProductStatus[];

  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly storeId?: string;

  @ApiProperty({
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;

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
    enum: FindStoreProductsAdminQuerySort,
    required: false,
    default: FindStoreProductsAdminQuerySort.CREATED_AT,
  })
  @IsEnum(FindStoreProductsAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStoreProductsAdminQuerySort = FindStoreProductsAdminQuerySort.CREATED_AT;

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
