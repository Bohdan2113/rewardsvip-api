import { Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum FindLiveStreamsLeaderboardsRecordsPublicQuerySort {
  'ORDER' = 'ORDER',
  'CASH' = 'CASH',
  'POINTS' = 'POINTS',
  'USERNAME' = 'USERNAME',
}

export class FindLiveStreamsLeaderboardsRecordsPublicQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindLiveStreamsLeaderboardsRecordsPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLiveStreamsLeaderboardsRecordsPublicQuerySort.ORDER,
  })
  @IsEnum(FindLiveStreamsLeaderboardsRecordsPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLiveStreamsLeaderboardsRecordsPublicQuerySort =
    FindLiveStreamsLeaderboardsRecordsPublicQuerySort.ORDER;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.asc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.asc;
}
