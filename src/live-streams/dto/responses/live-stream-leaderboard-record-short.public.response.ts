import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Expose, Transform, TransformFnParams, Type } from 'class-transformer';
import { LiveStreamLeaderboardPrizePublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-prize.public.response';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { ValidateNested } from 'class-validator';
import { LiveStreamLeaderboardMinimalResponse } from './live-stream-leaderboard.minimal.response';

export class LiveStreamLeaderboardRecordShortPublicResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => Number)
  public readonly orderPrevious!: number | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Transform((params: Omit<TransformFnParams, 'obj'> & { obj: LiveStreamLeaderboardRecordShortPublicResponse }) => {
    return params.obj.leaderboard.maskUsernames && params.obj.username
      ? params.obj.username.slice(0, 3) + '*'.repeat(Math.max(0, params.obj.username.length - 3))
      : params.obj.username;
  })
  public readonly username!: string | null;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly points!: Decimal;

  @ApiProperty({ type: () => LiveStreamLeaderboardPrizePublicResponse, required: true, nullable: false })
  @Expose()
  @Type(() => LiveStreamLeaderboardPrizePublicResponse)
  public readonly prize!: LiveStreamLeaderboardPrizePublicResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  @Transform((params: Omit<TransformFnParams, 'obj'> & { obj: LiveStreamLeaderboardRecordShortPublicResponse }) => {
    return !params.obj.leaderboard.maskUsernames ? params.obj.userId : null;
  })
  public readonly userId!: string | null;

  @ApiProperty({ type: () => UserPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserPublicResponse)
  @Transform((params: Omit<TransformFnParams, 'obj'> & { obj: LiveStreamLeaderboardRecordShortPublicResponse }) => {
    return !params.obj.leaderboard.maskUsernames ? params.obj.user : null;
  })
  public readonly user!: UserPublicResponse | null;

  @ApiProperty({ type: () => LiveStreamLeaderboardMinimalResponse, required: true, nullable: false })
  @Expose()
  @ValidateNested()
  @Type(() => LiveStreamLeaderboardMinimalResponse)
  public readonly leaderboard!: LiveStreamLeaderboardMinimalResponse;

  static prismaSelect() {
    return {
      order: true,
      orderPrevious: true,
      points: true,
      username: true,
      prize: { select: LiveStreamLeaderboardPrizePublicResponse.prismaSelect() },
      userId: true,
      user: { select: UserPublicResponse.prismaSelect() },
      leaderboard: { select: LiveStreamLeaderboardMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboardRecord'], 'findUnique'>['select'];
  }
}
