import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsEnum } from 'class-validator';
import { ChartInterval } from '../../../../../libs/common/src/shared/enums/chart-interval.enum';

export class FindChartsCreatorQuery {
  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Type(() => Date)
  public readonly fromDate!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Type(() => Date)
  public readonly toDate!: Date;

  @ApiProperty({ enum: ChartInterval, required: true, nullable: false, default: ChartInterval.DAY })
  @IsEnum(ChartInterval)
  @Type(() => String)
  public readonly interval: ChartInterval = ChartInterval.DAY;
}
