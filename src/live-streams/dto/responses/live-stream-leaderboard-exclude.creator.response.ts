import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LiveStreamLeaderboardExcludeAdminResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-exclude.admin.response';
import { LiveStreamLeaderboardCreatorResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.creator.response';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class LiveStreamLeaderboardExcludeCreatorResponse extends LiveStreamLeaderboardExcludeAdminResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string | null;

  @ApiProperty({ type: () => LiveStreamLeaderboardCreatorResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LiveStreamLeaderboardCreatorResponse)
  public readonly leaderboard!: LiveStreamLeaderboardCreatorResponse | null;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      type: true,
      userId: true,
      user: { select: UserPublicResponse.prismaSelect() },
      creatorId: true,
      leaderboardId: true,
      leaderboard: { select: LiveStreamLeaderboardCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboardExclude'], 'findUnique'>['select'];
  }
}
