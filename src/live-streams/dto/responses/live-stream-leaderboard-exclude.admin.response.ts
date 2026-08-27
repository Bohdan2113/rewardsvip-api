import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsUUID } from 'class-validator';
import { LiveStreamLeaderboardPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.public.response';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../../libs/common/src';
import {
  LeaderboardExcludeType,
  LiveStreamLeaderboardExcludeType,
  Prisma,
} from '../../../../libs/common/src/prisma/.generated/client';

export class LiveStreamLeaderboardExcludeAdminResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: LeaderboardExcludeType, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly type!: LiveStreamLeaderboardExcludeType;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserPublicResponse })
  @Expose()
  @Type(() => UserPublicResponse)
  public readonly user!: UserPublicResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly leaderboardId!: string | null;

  @ApiProperty({ type: () => LiveStreamLeaderboardPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LiveStreamLeaderboardPublicResponse)
  public readonly leaderboard!: LiveStreamLeaderboardPublicResponse | null;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      type: true,
      userId: true,
      user: { select: UserPublicResponse.prismaSelect() },
      leaderboardId: true,
      leaderboard: { select: LiveStreamLeaderboardPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboardExclude'], 'findUnique'>['select'];
  }
}
