import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LiveStreamLeaderboardPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.public.response';

export class LiveStreamLeaderboardCreatorResponse extends LiveStreamLeaderboardPublicResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string | null;

  static prismaSelect() {
    return {
      ...LiveStreamLeaderboardPublicResponse.prismaSelect(),

      creatorId: true,
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboard'], 'findUnique'>['select'];
  }
}
