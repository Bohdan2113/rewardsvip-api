import { ChallengeStatus, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChallengeUserResponse } from 'src/challenges/dto/response/challenge.user.response';
import { ChallengeTransactionHistoryResponse } from './history/challenge.transaction.history.response';

export class ChallengeHistoryUserResponse {
  @ApiProperty({ example: ChallengeStatus.ARCHIVED, enum: ChallengeStatus, type: 'string' })
  @Expose()
  public readonly status!: ChallengeStatus;

  @ApiProperty({ example: 'Some date', type: 'string' })
  @Expose()
  public readonly completedAt!: Date | null;

  @ApiProperty()
  @Type(() => ChallengeUserResponse)
  @Expose()
  public readonly storeChallenge!: ChallengeUserResponse;

  @ApiProperty()
  @Type(() => ChallengeTransactionHistoryResponse)
  @Expose()
  public readonly rewardTransactions!: ChallengeTransactionHistoryResponse[];

  static prismaSelect(userId: string) {
    return {
      status: true,
      completedAt: true,
      storeChallenge: { select: ChallengeUserResponse.prismaSelect(userId) },
      rewardTransactions: { select: ChallengeTransactionHistoryResponse.prismaSelect() },
    } satisfies Prisma.UserChallengeProgressSelect;
  }
}
