import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { BaseFindProductsQuery } from './base-find-products.query';

export enum FindStoreProductsPublicQuerySort {
  ID = 'ID',
  NAME = 'NAME',
  PRICE = 'PRICE',
  CREATED_AT = 'CREATED_AT',
}

export class FindStoreProductsPublicQuery extends BaseFindProductsQuery {
  @ApiProperty({
    enum: FindStoreProductsPublicQuerySort,
    required: false,
    default: FindStoreProductsPublicQuerySort.NAME,
  })
  @IsEnum(FindStoreProductsPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStoreProductsPublicQuerySort = FindStoreProductsPublicQuerySort.NAME;

  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly categoryId?: string;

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
