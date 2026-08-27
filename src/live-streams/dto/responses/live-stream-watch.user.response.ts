import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Expose, Type } from 'class-transformer';

export class LiveStreamMetadataUserResponse {
  @ApiProperty({ type: 'string', format: 'float', required: true, nullable: false })
  @Type(() => String)
  @Expose()
  public readonly rate!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Type(() => Number)
  @Expose()
  public readonly duration!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Type(() => String)
  @Expose()
  public readonly points!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Type(() => String)
  @Expose()
  public readonly pointsDistributed!: Decimal;
}
