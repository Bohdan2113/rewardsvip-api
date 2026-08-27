import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import {
  LiveStreamLeaderboardPeriod,
  LiveStreamLeaderboardRule,
  Prisma,
} from '../../../../libs/common/src/prisma/.generated/client';
import { UserCommonResponse } from 'src/auth/dto/responses/user.common.response';
import { LiveStreamLeaderboardMinimalResponse } from './live-stream-leaderboard.minimal.response';

export class LiveStreamLeaderboardCommonResponse extends LiveStreamLeaderboardMinimalResponse {
  @ApiProperty({ enum: LiveStreamLeaderboardRule, isArray: true, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly rules!: LiveStreamLeaderboardRule[];

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly isPaused!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly isPrimary!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => Boolean)
  public readonly autoRecreate!: boolean;

  @ApiProperty({ type: 'integer', isArray: false, required: true, nullable: false, example: 100 })
  @Expose()
  @Type(() => Number)
  public readonly positionsTotalCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsTotalPoints!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsTopCash!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 1000 })
  @Expose()
  @Type(() => String)
  public readonly positionsSummaryCash!: Decimal;

  @ApiProperty({ enum: LiveStreamLeaderboardPeriod, isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly period!: LiveStreamLeaderboardPeriod;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly creatorId!: string | null;

  @ApiProperty({ type: () => UserCommonResponse, required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => UserCommonResponse)
  public readonly creator!: UserCommonResponse | null;

  static prismaSelect() {
    return {
      ...LiveStreamLeaderboardMinimalResponse.prismaSelect(),
      rules: true,
      isPaused: true,
      isPrimary: true,
      autoRecreate: true,
      positionsTotalCount: true,
      positionsTotalPoints: true,
      positionsTopCash: true,
      positionsSummaryCash: true,
      period: true,
      creatorId: true,
      creator: { select: UserCommonResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboard'], 'findUnique'>['select'];
  }
}
