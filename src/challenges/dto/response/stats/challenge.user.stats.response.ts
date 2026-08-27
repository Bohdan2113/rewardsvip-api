import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class ChallengeUserStatsResponse {
  @ApiProperty({ type: 'string', format: 'decimal', example: '1.0' })
  @Type(() => String)
  @Expose()
  public readonly totalGemsEarned!: string;

  @ApiProperty({ type: 'string', format: 'decimal', example: '1.0' })
  @Type(() => String)
  @Expose()
  public readonly totalGemsClaimed!: string;

  @ApiProperty({ type: 'integer', example: 10 })
  @Type(() => Number)
  @Expose()
  public readonly totalQuestsCompleted!: number;
}
