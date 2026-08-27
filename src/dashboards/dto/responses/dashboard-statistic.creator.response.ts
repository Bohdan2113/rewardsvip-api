import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { CreatorStatisticCreatorResponse } from '../../../creators/dto/responses/creator-statistic.creator.response';

@Exclude()
export class DashboardStatisticCreatorResponse extends CreatorStatisticCreatorResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly onlinesCount!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly leaderboardsPlatformsCount!: number;
}
