import { RaffleStatus, RaffleTypes } from '@app/common/prisma/.generated/enums';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional } from 'class-validator';
import { BaseFindRaffleQuery } from './find-raffle.base.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';

export enum FindRaffleUserQuerySort {
  NAME = 'NAME',
  START_AT = 'START_AT',
  END_AT = 'END_AT',
}

export class FindStoreRaffleUserQuery extends BaseFindRaffleQuery {
  @ApiProperty({
    enum: FindRaffleUserQuerySort,
    required: false,
    default: FindRaffleUserQuerySort.START_AT,
  })
  @IsEnum(FindRaffleUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindRaffleUserQuerySort = FindRaffleUserQuerySort.START_AT;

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
}
