import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { CasinoReferralPublicResponse } from 'src/casinos/dto/responses/casino-referral.public.response';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LeaderboardRecordPublicResponse } from './leaderboard-record.public.response';

export class LeaderboardRecordCreatorResponse extends OmitType(LeaderboardRecordPublicResponse, ['referral']) {
  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly prizeAddress!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly prizeTransaction!: string | null;

  @ApiProperty({ type: () => CasinoReferralPublicResponse, required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => CasinoReferralPublicResponse)
  public readonly referral!: CasinoReferralPublicResponse | null;

  static prismaSelect() {
    return {
      ...LeaderboardRecordPublicResponse.prismaSelect(),

      prizeAddress: true,
      prizeTransaction: true,
      referral: { select: CasinoReferralPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['leaderboardRecord'], 'findUnique'>['select'];
  }
}
