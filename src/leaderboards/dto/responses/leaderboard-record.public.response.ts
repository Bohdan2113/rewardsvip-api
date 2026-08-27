import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { CasinoReferralPublicResponse } from 'src/casinos/dto/responses/casino-referral.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { CashRewardPaymentStatus, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LeaderboardRecordShortPublicResponse } from './leaderboard-record-short.public.response';
import { LeaderboardCommonResponse } from './leaderboard.common.response';

export class LeaderboardRecordPublicResponse extends LeaderboardRecordShortPublicResponse {
  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: CashRewardPaymentStatus, required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => String)
  @IsEnum(CashRewardPaymentStatus)
  public readonly statusPayment!: CashRewardPaymentStatus;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly leaderboardId!: string;

  @ApiProperty({ type: () => LeaderboardCommonResponse, required: true, nullable: false })
  @Expose()
  @Type(() => LeaderboardCommonResponse)
  public readonly leaderboard!: LeaderboardCommonResponse;

  @ApiProperty({ type: () => CasinoReferralPublicResponse, required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => CasinoReferralPublicResponse)
  public readonly referral!: CasinoReferralPublicResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly supportTicketId!: string | null;

  static prismaSelect() {
    return {
      ...LeaderboardRecordShortPublicResponse.prismaSelect(),

      createdAt: true,
      updatedAt: true,
      statusPayment: true,
      leaderboardId: true,
      leaderboard: { select: LeaderboardCommonResponse.prismaSelect() },
      referral: { select: CasinoReferralPublicResponse.prismaSelect() },
      supportTicketId: true,
    } satisfies Prisma.Args<PrismaService['$']['leaderboardRecord'], 'findUnique'>['select'];
  }
}
