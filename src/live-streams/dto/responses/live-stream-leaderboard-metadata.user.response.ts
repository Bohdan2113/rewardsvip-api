import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Expose, Type } from 'class-transformer';
import { LiveStreamLeaderboardPrizePublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-prize.public.response';

export class LiveStreamLeaderboardMetadataUserResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly points!: Decimal;

  @ApiProperty({ type: () => LiveStreamLeaderboardPrizePublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LiveStreamLeaderboardPrizePublicResponse)
  public readonly prize!: LiveStreamLeaderboardPrizePublicResponse | null;
}
