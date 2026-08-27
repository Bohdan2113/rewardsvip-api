import { InventoryItemSource, Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindInventoryItemsUserQuerySort {
  'ID' = 'ID',
  'PRICE' = 'PRICE',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindInventoryItemsUserQuery extends PaginatedQuery {
  @ApiProperty({ enum: InventoryItemSource, isArray: true, required: false, nullable: false })
  @IsEnum(InventoryItemSource, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly sources?: InventoryItemSource[];

  @ApiProperty({ type: 'string', isArray: true, required: false, nullable: false })
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly orderIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly productIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly lootboxIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindInventoryItemsUserQuerySort,
    required: false,
    nullable: false,
    default: FindInventoryItemsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindInventoryItemsUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindInventoryItemsUserQuerySort = FindInventoryItemsUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
