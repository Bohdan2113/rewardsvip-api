import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { TransactionTag, TransactionType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { WalletUserResponse } from '../../../wallets/dto/response/wallet.user.response';

export class TransactionMinimalResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly amount!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly beforeBalance!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly afterBalance!: Decimal;

  @ApiProperty({ enum: TransactionType })
  @Expose()
  @Type(() => String)
  public readonly type!: TransactionType;

  @ApiProperty({ enum: TransactionTag })
  @Expose()
  @Type(() => String)
  public readonly tag!: TransactionTag;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly walletId!: string;

  @ApiProperty({ type: () => WalletUserResponse, required: true, nullable: false })
  @Expose()
  @Type(() => WalletUserResponse)
  public readonly wallet!: WalletUserResponse;

  static prismaSelect() {
    return {
      id: true,
      amount: true,
      beforeBalance: true,
      afterBalance: true,
      type: true,
      tag: true,
      createdAt: true,
      walletId: true,
      wallet: { select: WalletUserResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['transaction'], 'findUnique'>['select'];
  }
}
