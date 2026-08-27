import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsInt, IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class CreatorStatisticPublicResponse {
  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly earnsTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly earnsMonthlyTotal!: Decimal;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly subscriptionsCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly subscriptionsMonthlyCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly watchTimeTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly watchTimeMonthlyTotal!: Decimal;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly liveStreamsWatchTimeTotal!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly liveStreamsWatchTimeMonthlyTotal!: number;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly liveStreamsWatchPointsTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly liveStreamsWatchPointsMonthlyTotal!: Decimal;

  static prismaSelect() {
    return {
      earnsTotal: true,
      earnsMonthlyTotal: true,
      subscriptionsCount: true,
      subscriptionsMonthlyCount: true,
      watchTimeTotal: true,
      watchTimeMonthlyTotal: true,
      liveStreamsWatchTimeTotal: true,
      liveStreamsWatchTimeMonthlyTotal: true,
      liveStreamsWatchPointsTotal: true,
      liveStreamsWatchPointsMonthlyTotal: true,
    } satisfies Prisma.Args<PrismaService['$']['creatorStatistic'], 'findUnique'>['select'];
  }
}
