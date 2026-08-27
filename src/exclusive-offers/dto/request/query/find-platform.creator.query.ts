import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SortOrder } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { BaseFindPlatformQuery } from './base-platform.admin.query';

export enum FindPlatformCreatorQuerySort {
  NAME = 'NAME',
  CREATED_AT = 'CREATED_AT',
}

export class FindPlatformCreatorQuery extends BaseFindPlatformQuery {
  @ApiProperty({
    enum: FindPlatformCreatorQuerySort,
    required: false,
    default: FindPlatformCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindPlatformCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindPlatformCreatorQuerySort = FindPlatformCreatorQuerySort.CREATED_AT;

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
