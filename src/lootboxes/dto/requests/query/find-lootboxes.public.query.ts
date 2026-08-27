import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { LootboxMark } from '../../../../../libs/common/src/prisma/.generated/enums';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindLootboxesPublicQuerySort {
  TOP_UNBOXING = 'TOP_UNBOXING',
  CREATED_AT = 'CREATED_AT',
  UPDATED_AT = 'UPDATED_AT',
  VERSION = 'VERSION',
  PRICE = 'PRICE',
}

export class FindLootboxesPublicQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly lootboxesIds?: string[];

  @ApiProperty({ type: 'string', isArray: true, required: false })
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly lootboxesSlugs?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ enum: LootboxMark, isArray: true, required: false })
  @IsEnum(LootboxMark, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly marks?: LootboxMark[];

  @ApiProperty({ type: 'number', required: false, nullable: false })
  @Min(0)
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  public readonly priceLte?: number;

  @ApiProperty({ type: 'number', required: false, nullable: false })
  @Min(0)
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  public readonly priceGte?: number;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLootboxesPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLootboxesPublicQuerySort.CREATED_AT,
  })
  @IsEnum(FindLootboxesPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLootboxesPublicQuerySort = FindLootboxesPublicQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
