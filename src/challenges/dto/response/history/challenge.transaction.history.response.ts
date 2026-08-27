import { Prisma, TransactionTag, TransactionType } from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class ChallengeTransactionHistoryResponse {
  @ApiProperty({ type: 'string', format: 'decimal', minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly amount!: Decimal;

  @ApiProperty({ enum: TransactionType, example: TransactionType.CREDIT })
  @Expose()
  public readonly type!: TransactionType;

  @ApiProperty({ enum: TransactionTag, example: TransactionTag.CHALLENGE })
  @Expose()
  public readonly tag!: TransactionTag;

  static prismaSelect() {
    return {
      amount: true,
      tag: true,
      type: true,
    } satisfies Prisma.TransactionSelect;
  }
}
