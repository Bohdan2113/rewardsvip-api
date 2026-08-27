import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Prisma } from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';

export enum FindPossibleStaffsCreatorQuerySort {
  'ID' = 'ID',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindPossibleStaffsCreatorQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindPossibleStaffsCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindPossibleStaffsCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindPossibleStaffsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindPossibleStaffsCreatorQuerySort = FindPossibleStaffsCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
