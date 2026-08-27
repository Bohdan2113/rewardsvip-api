import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { DashboardStatisticCreatorResponse } from './dashboard-statistic.creator.response';

@Exclude()
export class DashboardStatisticAdminResponse extends DashboardStatisticCreatorResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly creatorsCount!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly onlineAdminCount!: number;
}
