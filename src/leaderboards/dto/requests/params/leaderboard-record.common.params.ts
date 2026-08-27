import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';
import { LeaderboardCommonParams } from './leaderboard.common.params';

export class LeaderboardRecordCommonParams extends LeaderboardCommonParams {
  @ApiProperty({ type: 'integer', required: false, nullable: false })
  @IsInt()
  @Type(() => Number)
  public readonly leaderboardOrder!: number;
}
