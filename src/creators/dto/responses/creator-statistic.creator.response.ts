import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsInt, IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CreatorStatisticPublicResponse } from './creator-statistic.public.response';

export class CreatorStatisticCreatorResponse extends CreatorStatisticPublicResponse {
  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly walletsBalancesTotal!: Decimal;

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
  public readonly lootboxesCount!: number;

  @ApiProperty({ type: 'integer' })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly lootboxesMonthlyCount!: number;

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
      ...CreatorStatisticPublicResponse.prismaSelect(),

      walletsBalancesTotal: true,

      wagersTotal: true,
      wagersMonthlyTotal: true,

      watchTimeTotal: true,
      watchTimeMonthlyTotal: true,

      achievementsCount: true,
      achievementsMonthlyCount: true,

      lootboxesCount: true,
      lootboxesMonthlyCount: true,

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
    } satisfies Prisma.Args<PrismaService['$']['creatorStatistic'], 'findUnique'>['select'];
  }
}
