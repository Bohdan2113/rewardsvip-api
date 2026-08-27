import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { WalletUserResponse } from '../../../wallets/dto/response/wallet.user.response';
import { TransactionUserResponse } from './transaction.user.response';

export class TransactionCreatorResponse extends TransactionUserResponse {
  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly reason!: string | null;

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
      ...TransactionUserResponse.prismaSelect(),

      reason: true,
      walletId: true,
      wallet: { select: WalletUserResponse.prismaSelect() },
    } satisfies Prisma.TransactionSelect;
  }
}
