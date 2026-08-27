import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsInt, IsString } from 'class-validator';

@Exclude()
export class LeaderboardDashboardResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly activeLeaderboardsCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly totalPrizePoints!: Decimal;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly distinctPlayersCount!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly distinctStreamersCount!: number;
}
