import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';
import { LiveStreamLeaderboardCommonParams } from './live-stream-leaderboard.common.params';

export class LiveStreamLeaderboardRecordCommonParams extends LiveStreamLeaderboardCommonParams {
  @ApiProperty({ type: 'integer', required: false, nullable: false })
  @IsInt()
  @Type(() => Number)
  public readonly leaderboardOrder!: number;
}
