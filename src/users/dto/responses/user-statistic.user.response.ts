import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsInt, IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class UserStatisticUserResponse {
  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly walletsBalancesTotal!: Decimal;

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
  public readonly earnsTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly earnsMonthlyTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly wagersTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly wagersMonthlyTotal!: Decimal;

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
  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly achievementsCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly achievementsMonthlyCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly leaderboardsCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly leaderboardsMonthlyCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly leaderboardsActiveCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly leaderboardsCompletedCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesMonthlyCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesActiveCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesPendingCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly challengesPendingTokens!: Decimal;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesCompletedCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesWagersCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesWagersMonthlyCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesWagersActiveCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesWagersPendingCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly challengesWagersPendingTokens!: Decimal;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesWagersCompletedCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly rafflesCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly rafflesMonthlyCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly rafflesActiveCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly rafflesCompletedCount!: number;

  static prismaSelect() {
    return {
      walletsBalancesTotal: true,

      subscriptionsCount: true,
      subscriptionsMonthlyCount: true,

      earnsTotal: true,
      earnsMonthlyTotal: true,

      wagersTotal: true,
      wagersMonthlyTotal: true,

      watchTimeTotal: true,
      watchTimeMonthlyTotal: true,

      liveStreamsWatchTimeTotal: true,
      liveStreamsWatchTimeMonthlyTotal: true,
      liveStreamsWatchPointsTotal: true,
      liveStreamsWatchPointsMonthlyTotal: true,

      achievementsCount: true,
      achievementsMonthlyCount: true,

      leaderboardsCount: true,
      leaderboardsMonthlyCount: true,
      leaderboardsActiveCount: true,
      leaderboardsCompletedCount: true,

      challengesCount: true,
      challengesMonthlyCount: true,
      challengesActiveCount: true,
      challengesPendingCount: true,
      challengesPendingTokens: true,
      challengesCompletedCount: true,

      challengesWagersCount: true,
      challengesWagersMonthlyCount: true,
      challengesWagersActiveCount: true,
      challengesWagersPendingCount: true,
      challengesWagersPendingTokens: true,
      challengesWagersCompletedCount: true,

      rafflesCount: true,
      rafflesMonthlyCount: true,
      rafflesActiveCount: true,
      rafflesCompletedCount: true,
    } satisfies Prisma.Args<PrismaService['$']['userStatistic'], 'findUnique'>['select'];
  }
}
