import { Prisma, TransactionType } from '@app/common/prisma/.generated/client';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';
import { PrismaService } from '../../../libs/common/src';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { TransactionUserResponse } from '../dto/responses/transaction.user.response';

@Injectable()
export class TransactionCommonService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
  ) {}

  public async createWalletTransaction(
    data: Omit<
      Prisma.TransactionUncheckedCreateInput,
      'walletId' | 'beforeBalance' | 'afterBalance' | 'rollbackTransaction'
    >,
    wallet: Required<Pick<Prisma.WalletWhereInput, 'type' | 'userId' | 'storeId'>>,
    tx: PrismaTransaction,
  ) {
    const amount = new Decimal(data.amount.toString());

    if (!amount.gt(0)) {
      throw new BadRequestException({ code: 'TRANSACTION_AMOUNT_MUST_BE_POSITIVE' });
    }

    await tx.$executeRaw`
      SELECT * FROM wallets
      WHERE type = ${wallet.type} AND user_id = ${wallet.userId} AND store_id = ${wallet.storeId}
      FOR UPDATE
    `;

    const original = await tx.wallet.findFirst({
      select: { id: true, balance: true },
      where: { type: wallet.type, userId: wallet.userId, storeId: wallet.storeId },
    });

    if (!original) {
      throw new BadRequestException({ code: 'WALLET_NOT_FOUND' });
    }
    if (data.type === TransactionType.DEBIT && original.balance.lt(amount)) {
      throw new BadRequestException({ code: 'WALLET_INSUFFICIENT_BALANCE' });
    }

    const updated = await tx.wallet.update({
      where: { id: original.id },
      select: { id: true, balance: true },
      data: { balance: data.type === TransactionType.DEBIT ? { decrement: amount } : { increment: amount } },
    });

    const transaction = await tx.transaction.create({
      select: TransactionUserResponse.prismaSelect(),
      data: {
        tag: data.tag,
        type: data.type,

        walletId: original.id,
        amount,

        beforeBalance: original.balance,
        afterBalance: updated.balance,

        reason: data.reason ?? Prisma.skip,
        orderId: data.orderId ?? Prisma.skip,
        raffleId: data.raffleId ?? Prisma.skip,
        casinoWagerId: data.casinoWagerId ?? Prisma.skip,
        inventoryItemId: data.inventoryItemId ?? Prisma.skip,
        leaderboardRecordId: data.leaderboardRecordId ?? Prisma.skip,
        originalTransactionId: data.originalTransactionId ?? Prisma.skip,
        userChallengeProgressId: data.userChallengeProgressId ?? Prisma.skip,
      },
    });

    await this.websockets.sendToUser(transaction.wallet.userId, WebSocketEvent.BALANCE_UPDATED, transaction);

    return transaction;
  }

  @MurLock(10000, 'wallet-transaction-rollback', 'transactionId')
  public async rollbackTransaction(transactionId: string, tx: PrismaTransaction) {
    const transaction = await tx.transaction.findUnique({
      where: { id: transactionId },
      omit: { createdAt: true, updatedAt: true },
      include: {
        wallet: { select: { type: true, storeId: true, userId: true } },
        rollbackTransaction: { select: { id: true } },
      },
    });

    if (!transaction || transaction.type === TransactionType.RESET) {
      throw new BadRequestException({ code: 'TRANSACTION_NOT_FOUND' });
    }
    if (transaction.originalTransactionId || transaction.rollbackTransaction) {
      throw new BadRequestException({ code: 'TRANSACTION_HAS_ALREADY_BEEN_ROLLED_BACK' });
    }

    return await this.createWalletTransaction(
      {
        ...transaction,
        originalTransactionId: transaction.id,
        type: transaction.type === TransactionType.DEBIT ? TransactionType.CREDIT : TransactionType.DEBIT,
      },
      transaction.wallet,
      tx,
    );
  }
}
