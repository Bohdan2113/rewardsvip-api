import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { BaseFindPlatformQuery } from './base-platform.admin.query';

export enum FindStorePlatformUserQuerySort {
  NAME = 'NAME',
}

export class FindStorePlatformUserQuery extends BaseFindPlatformQuery {
  @ApiProperty({
    enum: FindStorePlatformUserQuerySort,
    required: false,
    default: FindStorePlatformUserQuerySort.NAME,
  })
  @IsEnum(FindStorePlatformUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindStorePlatformUserQuerySort = FindStorePlatformUserQuerySort.NAME;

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
