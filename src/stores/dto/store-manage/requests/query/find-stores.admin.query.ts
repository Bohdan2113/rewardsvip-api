import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseFindStoresQuery } from './base-find-stores.query';
import { StoreStatus, WalletType } from '@app/common/prisma/.generated/enums';

export enum FindStoresAdminQuerySort {
  ID = 'ID',
  CREATED_AT = 'CREATED_AT',
}

export class FindStoresAdminQuery extends BaseFindStoresQuery {
  @ApiProperty({
    enum: FindStoresAdminQuerySort,
    required: false,
    default: FindStoresAdminQuerySort.CREATED_AT,
    description: 'Field to sort by',
  })
  @IsEnum(FindStoresAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStoresAdminQuerySort = FindStoresAdminQuerySort.CREATED_AT;

  @ApiProperty({
    enum: StoreStatus,
    required: false,
  })
  @IsEnum(StoreStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: StoreStatus;

  @ApiProperty({
    enum: StoreStatus,
    required: false,
  })
  @IsEnum(WalletType)
  @IsOptional()
  @Type(() => String)
  public readonly type?: WalletType;
}
