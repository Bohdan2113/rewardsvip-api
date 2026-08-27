import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export enum FindLootboxesOpenHistoryUserQuerySort {
  ODDS = 'ODDS',
  CREATED_AT = 'CREATED_AT',
  LOOTBOX_ID = 'LOOTBOX_ID',
  PRODUCT_ID = 'PRODUCT_ID',
  PRODUCT_PRICE = 'PRODUCT_PRICE',
}

export class FindLootboxesOpenHistoryUserQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly userIds?: string[];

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

  @ApiProperty({
    enum: FindLootboxesOpenHistoryUserQuerySort,
    required: false,
    nullable: false,
    default: FindLootboxesOpenHistoryUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindLootboxesOpenHistoryUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLootboxesOpenHistoryUserQuerySort = FindLootboxesOpenHistoryUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
