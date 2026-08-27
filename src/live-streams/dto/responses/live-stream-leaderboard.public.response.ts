import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LiveStreamLeaderboardRecordShortPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record-short.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LiveStreamLeaderboardCommonResponse } from './live-stream-leaderboard.common.response';

export class LiveStreamLeaderboardPublicResponse extends LiveStreamLeaderboardCommonResponse {
  @ApiProperty({
    type: () => LiveStreamLeaderboardRecordShortPublicResponse,
    isArray: true,
    required: true,
    nullable: false,
  })
  @Expose()
  @Type(() => LiveStreamLeaderboardRecordShortPublicResponse)
  public readonly records!: LiveStreamLeaderboardRecordShortPublicResponse[];

  static prismaSelect() {
    return {
      ...LiveStreamLeaderboardCommonResponse.prismaSelect(),

      records: {
        take: 3,
        orderBy: { order: Prisma.SortOrder.asc },
        select: LiveStreamLeaderboardRecordShortPublicResponse.prismaSelect(),
      },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboard'], 'findUnique'>['select'];
  }
}
