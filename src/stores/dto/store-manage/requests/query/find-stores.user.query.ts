import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseFindStoresQuery } from './base-find-stores.query';

export enum FindStoresUserQuerySort {
  CREATED_AT = 'CREATED_AT',
}

export class FindStoresUserQuery extends BaseFindStoresQuery {
  @ApiProperty({
    enum: FindStoresUserQuerySort,
    required: false,
    default: FindStoresUserQuerySort.CREATED_AT,
    description: 'Field to sort by',
  })
  @IsEnum(FindStoresUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStoresUserQuerySort = FindStoresUserQuerySort.CREATED_AT;
}
