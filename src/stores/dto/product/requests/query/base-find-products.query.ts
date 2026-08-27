import { ProductStatus, ProductType, ProductUsage } from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { arrayTransformer } from '../../../../../../libs/common/src/shared/transformers/array.transformer';

export abstract class BaseFindProductsQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly includeIds?: string[];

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
    description: 'Search by product name',
    required: false,
    example: 'Widget',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    description: 'Filter by store Slug',
    required: false,
    example: 1,
  })
  @IsOptional()
  @Type(() => String)
  @MaxLength(100)
  public readonly storeSlug?: string;

  @ApiProperty({
    description: 'Operational type of the product',
    enum: ProductType,
    isArray: true,
    example: ProductType.DIGITAL,
    required: false,
    default: ProductType.DIGITAL,
  })
  @IsEnum(ProductType, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly type?: ProductType[];
}
