import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { IsOptional, ValidateNested } from 'class-validator';
import { LeaderboardPrizePublicResponse } from './leaderboard-prize.public.response';

export class LeaderboardRecordShortPublicResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => Number)
  public readonly orderPrevious!: number | null;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly wagered!: Decimal;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly casinoUsername!: string | null;

  @ApiProperty({ type: () => LeaderboardPrizePublicResponse, required: true, nullable: false })
  @Expose()
  @Type(() => LeaderboardPrizePublicResponse)
  public readonly prize!: LeaderboardPrizePublicResponse;

  static prismaSelect() {
    return {
      order: true,
      orderPrevious: true,
      wagered: true,
      casinoUsername: true,
      prize: { select: LeaderboardPrizePublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['leaderboardRecord'], 'findUnique'>['select'];
  }
}
