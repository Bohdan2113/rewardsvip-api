import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class DashboardChartCreatorResponse {
  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly start!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly end!: Date;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly usersCount!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly wageredCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly wageredTotal!: Decimal;
}
