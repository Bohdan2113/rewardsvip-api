import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { LeaderboardPrizePublicResponse } from './leaderboard-prize.public.response';

export class LeaderboardMetadataUserResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly wagered!: Decimal;

  @ApiProperty({ type: () => LeaderboardPrizePublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LeaderboardPrizePublicResponse)
  public readonly prize!: LeaderboardPrizePublicResponse | null;
}
