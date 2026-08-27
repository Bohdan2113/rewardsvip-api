import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export enum FindLiveStreamsLeaderboardsPrizesPublicQuerySort {
  'ORDER' = 'ORDER',
  'CASH' = 'CASH',
}

export class FindLiveStreamsLeaderboardsPrizesPublicQuery {
  @ApiProperty({
    enum: FindLiveStreamsLeaderboardsPrizesPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLiveStreamsLeaderboardsPrizesPublicQuerySort.ORDER,
  })
  @IsEnum(FindLiveStreamsLeaderboardsPrizesPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLiveStreamsLeaderboardsPrizesPublicQuerySort =
    FindLiveStreamsLeaderboardsPrizesPublicQuerySort.ORDER;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.asc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.asc;
}
