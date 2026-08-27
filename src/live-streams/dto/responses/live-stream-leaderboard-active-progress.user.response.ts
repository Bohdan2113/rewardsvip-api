import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LiveStreamLeaderboardProgressUserResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-progress.user.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LiveStreamLeaderboardCommonResponse } from './live-stream-leaderboard.common.response';

export class LiveStreamLeaderboardActiveProgressUserResponse extends LiveStreamLeaderboardCommonResponse {
  @ApiProperty({ type: () => LiveStreamLeaderboardProgressUserResponse, required: true, nullable: false })
  @Expose()
  @Type(() => LiveStreamLeaderboardProgressUserResponse)
  public readonly progress!: LiveStreamLeaderboardProgressUserResponse;

  static prismaSelect() {
    return {
      ...LiveStreamLeaderboardCommonResponse.prismaSelect(),
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboard'], 'findUnique'>['select'];
  }
}
