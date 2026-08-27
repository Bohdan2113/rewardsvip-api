import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LiveStreamLeaderboardRecordShortPublicResponse } from './live-stream-leaderboard-record-short.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LiveStreamLeaderboardCommonResponse } from './live-stream-leaderboard.common.response';

export class LiveStreamLeaderboardRecordPublicResponse extends LiveStreamLeaderboardRecordShortPublicResponse {
  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly leaderboardId!: string;

  @ApiProperty({ type: () => LiveStreamLeaderboardCommonResponse, required: true, nullable: false })
  @Expose()
  @Type(() => LiveStreamLeaderboardCommonResponse)
  public override readonly leaderboard!: LiveStreamLeaderboardCommonResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly supportTicketId!: string | null;

  static prismaSelect() {
    return {
      ...LiveStreamLeaderboardRecordShortPublicResponse.prismaSelect(),
      createdAt: true,
      updatedAt: true,
      leaderboardId: true,
      leaderboard: { select: LiveStreamLeaderboardCommonResponse.prismaSelect() },
      supportTicketId: true,
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboardRecord'], 'findUnique'>['select'];
  }
}
