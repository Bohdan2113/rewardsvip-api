import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CasinoProviderCommonResponse } from 'src/casinos/dto/responses/casino-provider.common.response';
import { PrismaService } from '../../../../libs/common/src';
import { LeaderboardPeriod, LeaderboardStatus, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';

export class LeaderboardCommonResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly startedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly endedAt!: Date;

  @ApiProperty({ enum: LeaderboardPeriod, isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly period!: LeaderboardPeriod;

  @ApiProperty({ enum: LeaderboardStatus, isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly status!: LeaderboardStatus;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: () => CasinoProviderCommonResponse })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @Expose()
  @Type(() => Boolean)
  public readonly autoRecreate!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @Expose()
  @Type(() => Boolean)
  public readonly maskUsernames!: boolean;

  @ApiProperty({ type: 'integer', required: true, nullable: false, example: 100 })
  @Expose()
  @Type(() => Number)
  public readonly positionsTotalCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsTotalWagers!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsTopCash!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsSummaryCash!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsTopPoints!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsSummaryPoints!: Decimal;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: 'array', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly rules!: string[];

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly creator!: UserMinimalResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      startedAt: true,
      endedAt: true,
      period: true,
      status: true,
      name: true,
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
      autoRecreate: true,
      maskUsernames: true,
      positionsTotalCount: true,
      positionsTotalWagers: true,
      positionsTopCash: true,
      positionsSummaryCash: true,
      positionsTopPoints: true,
      positionsSummaryPoints: true,
      rules: true,
      creatorId: true,
      creator: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['leaderboard'], 'findUnique'>['select'];
  }
}
