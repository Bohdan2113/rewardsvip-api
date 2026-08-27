import { Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum FindLeaderboardsRecordsPublicQuerySort {
  'ORDER' = 'ORDER',
  'POINTS' = 'POINTS',
  'CASH' = 'CASH',
  'WAGERED' = 'WAGERED',
  'CASINO_USERNAME' = 'CASINO_USERNAME',
}

export class FindLeaderboardsRecordsPublicQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLeaderboardsRecordsPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLeaderboardsRecordsPublicQuerySort.ORDER,
  })
  @IsEnum(FindLeaderboardsRecordsPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLeaderboardsRecordsPublicQuerySort = FindLeaderboardsRecordsPublicQuerySort.ORDER;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.asc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.asc;
}
