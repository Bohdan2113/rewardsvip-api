import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Expose, Type } from 'class-transformer';

export class LiveStreamLeaderboardProgressUserResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly pointsBaseline!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly pointsCurrent!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly pointsRequired!: Decimal;
}
