import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { LiveStreamLeaderboardRecordPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.public.response';
import { UserCreatorResponse } from 'src/users/dto/responses/user.creator.response';
import { PrismaService } from '../../../../libs/common/src';
import { CashRewardPaymentStatus, Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class LiveStreamLeaderboardRecordAdminResponse extends OmitType(LiveStreamLeaderboardRecordPublicResponse, [
  'userId',
  'user',
] as const) {
  @ApiProperty({ enum: CashRewardPaymentStatus, required: true, nullable: false })
  @IsEnum(CashRewardPaymentStatus)
  @Expose()
  @Type(() => String)
  public readonly statusPayment!: CashRewardPaymentStatus;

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

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly userId!: string | null;

  @ApiProperty({ type: () => UserCreatorResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserCreatorResponse)
  public readonly user!: UserCreatorResponse | null;

  static prismaSelect() {
    return {
      ...LiveStreamLeaderboardRecordPublicResponse.prismaSelect(),

      statusPayment: true,
      prizeAddress: true,
      prizeTransaction: true,
      userId: true,
      user: { select: UserCreatorResponse.prismaSelect(crypto.randomUUID()) },
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboardRecord'], 'findUnique'>['select'];
  }
}
