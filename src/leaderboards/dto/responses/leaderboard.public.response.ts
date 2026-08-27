import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '@app/common/prisma/.generated/client';
import { LeaderboardRecordShortPublicResponse } from './leaderboard-record-short.public.response';
import { LeaderboardCommonResponse } from './leaderboard.common.response';

export class LeaderboardPublicResponse extends LeaderboardCommonResponse {
  @ApiProperty({
    type: () => LeaderboardRecordShortPublicResponse,
    isArray: true,
    required: true,
    nullable: false,
  })
  @Expose()
  @Type(() => LeaderboardRecordShortPublicResponse)
  public readonly records!: LeaderboardRecordShortPublicResponse[];

  static prismaSelect() {
    return {
      ...LeaderboardCommonResponse.prismaSelect(),

      records: {
        take: 3,
        orderBy: { order: Prisma.SortOrder.asc },
        select: LeaderboardRecordShortPublicResponse.prismaSelect(),
      },
    } satisfies Prisma.Args<PrismaService['$']['leaderboard'], 'findUnique'>['select'];
  }
}
