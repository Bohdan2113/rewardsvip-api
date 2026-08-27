import { ChallengeStatus, Prisma, CashRewardPaymentStatus } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserMinimalResponse } from 'src/auth/dto/responses/user.minimal.response';
import { ChallengeResponse } from './challenge.response';

export class UserChallengeProgressReviewResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: true,
    nullable: false,
    example: '2025-07-07T10:11:05.001Z',
  })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: true,
    nullable: false,
    example: '2025-07-07T10:11:05.001Z',
  })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ example: ChallengeStatus.IN_PROCESS, enum: ChallengeStatus })
  @Expose()
  public readonly status!: ChallengeStatus;

  @ApiProperty({ type: 'string', enum: CashRewardPaymentStatus })
  @Type(() => String)
  @Expose()
  public readonly statusPayment!: CashRewardPaymentStatus;

  @ApiProperty({ example: 'Some link' })
  @Expose()
  public readonly proofLink!: string | null;

  @ApiProperty({ example: 'Some image' })
  @Expose()
  public readonly proofImageKey!: string | null;

  @ApiProperty({ type: 'string', nullable: true })
  @Type(() => String)
  @Expose()
  public readonly prizeAddress!: string | null;

  @ApiProperty({ type: 'string', nullable: true })
  @Type(() => String)
  @Expose()
  public readonly prizeTransaction!: string | null;

  @ApiProperty()
  @Type(() => ChallengeResponse)
  @Expose()
  public readonly storeChallenge!: ChallengeResponse;

  @ApiProperty()
  @Type(() => UserMinimalResponse)
  @Expose()
  public readonly user!: UserMinimalResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      statusPayment: true,
      proofLink: true,
      proofImageKey: true,
      prizeAddress: true,
      prizeTransaction: true,
      user: { select: UserMinimalResponse.prismaSelect() },
      storeChallenge: { select: ChallengeResponse.prismaSelect() },
    } satisfies Prisma.UserChallengeProgressSelect;
  }
}
