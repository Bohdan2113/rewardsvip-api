import { RaffleStatus, RaffleTypes } from '@app/common/prisma/.generated/enums';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { BaseFindRaffleQuery } from './find-raffle.base.query';

export enum FindRaffleAdminQuerySort {
  ID = 'ID',
  NAME = 'NAME',
  UPDATED_AT = 'UPDATED_AT',
  START_AT = 'START_AT',
  END_AT = 'END_AT',
}

export class FindStoreRaffleAdminQuery extends BaseFindRaffleQuery {
  @ApiProperty({
    enum: FindRaffleAdminQuerySort,
    required: false,
    default: FindRaffleAdminQuerySort.START_AT,
  })
  @IsEnum(FindRaffleAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindRaffleAdminQuerySort = FindRaffleAdminQuerySort.START_AT;

  @ApiProperty({
    enum: SortOrder,
    required: false,
    default: SortOrder.desc,
  })
  @IsEnum(SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: SortOrder = SortOrder.desc;

  @ApiProperty({
    enum: RaffleStatus,
    isArray: true,
    required: false,
    description: 'Filter by one or more statuses (comma-separated in query string)',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(RaffleStatus, { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly status?: RaffleStatus[];

  @ApiProperty({
    enum: RaffleTypes,
    isArray: true,
    required: false,
    description: 'Filter by one or more types (comma-separated in query string)',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(RaffleTypes, { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly type?: RaffleTypes[];

  @ApiProperty({
    description: 'Filter by store Slug',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsArray()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly storeSlug?: string[];

  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @IsArray()
  @Transform(arrayTransformer)
  public readonly ownerId?: string[];
}
