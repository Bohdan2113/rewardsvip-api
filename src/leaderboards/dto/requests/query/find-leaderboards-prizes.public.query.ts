import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export enum FindLeaderboardsPrizesPublicQuerySort {
  'ORDER' = 'ORDER',
  'POINTS' = 'POINTS',
  'CASH' = 'CASH',
}

export class FindLeaderboardsPrizesPublicQuery {
  @ApiProperty({
    enum: FindLeaderboardsPrizesPublicQuerySort,
    required: false,
    nullable: false,
    default: FindLeaderboardsPrizesPublicQuerySort.ORDER,
  })
  @IsEnum(FindLeaderboardsPrizesPublicQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindLeaderboardsPrizesPublicQuerySort = FindLeaderboardsPrizesPublicQuerySort.ORDER;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.asc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.asc;
}
