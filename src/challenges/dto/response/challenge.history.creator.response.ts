import { ChallengeStatus, Prisma, CashRewardPaymentStatus } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsEnum } from 'class-validator';
import { UserCreatorResponse } from 'src/users/dto/responses/user.creator.response';
import { ChallengeResponse } from './challenge.response';

export class ChallengeHistoryCreatorResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: ChallengeStatus.ARCHIVED, enum: ChallengeStatus, type: 'string' })
  @Expose()
  public readonly status!: ChallengeStatus;

  @ApiProperty({ example: 'Some date', type: 'string' })
  @Expose()
  public readonly completedAt!: Date | null;

  @ApiProperty({ enum: CashRewardPaymentStatus, example: CashRewardPaymentStatus.PENDING })
  @Expose()
  @IsEnum(CashRewardPaymentStatus)
  public readonly statusPayment!: CashRewardPaymentStatus;

  @ApiProperty({ type: 'string', nullable: true })
  @Type(() => String)
  @Expose()
  public readonly prizeAddress!: string | null;

  @ApiProperty({ type: 'string', nullable: true })
  @Type(() => String)
  @Expose()
  public readonly prizeTransaction!: string | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly supportTicketId!: string | null;

  @ApiProperty()
  @Type(() => UserCreatorResponse)
  @Expose()
  public readonly user!: UserCreatorResponse;

  @ApiProperty()
  @Type(() => ChallengeResponse)
  @Expose()
  public readonly storeChallenge!: ChallengeResponse;

  static prismaSelect() {
    return {
      id: true,
      status: true,
      completedAt: true,
      statusPayment: true,
      prizeAddress: true,
      prizeTransaction: true,
      supportTicketId: true,
      user: { select: UserCreatorResponse.prismaSelect(crypto.randomUUID()) },
      storeChallenge: { select: ChallengeResponse.prismaSelect() },
    } satisfies Prisma.UserChallengeProgressSelect;
  }
}
