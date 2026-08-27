import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LeaderboardProgressUserResponse } from 'src/leaderboards/dto/responses/leaderboard-progress.user.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LeaderboardCommonResponse } from './leaderboard.common.response';

export class LeaderboardActiveProgressUserResponse extends LeaderboardCommonResponse {
  @ApiProperty({ type: () => LeaderboardProgressUserResponse, required: true, nullable: false })
  @Expose()
  @Type(() => LeaderboardProgressUserResponse)
  public readonly progress!: LeaderboardProgressUserResponse;

  static prismaSelect() {
    return {
      ...LeaderboardCommonResponse.prismaSelect(),
    } satisfies Prisma.Args<PrismaService['$']['leaderboard'], 'findUnique'>['select'];
  }
}
