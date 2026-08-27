import { Module } from '@nestjs/common';
import { TransactionsAdminController } from './controllers/transactions.admin.controller';
import { TransactionsCreatorController } from './controllers/transactions.creator.controller';
import { TransactionsUserController } from './controllers/transactions.user.controller';
import { TransactionAdminService } from './services/transaction.admin.service';
import { TransactionCommonService } from './services/transaction.common.service';
import { TransactionCreatorService } from './services/transaction.creator.service';
import { TransactionUserService } from './services/transaction.user.service';

@Module({
  controllers: [TransactionsUserController, TransactionsCreatorController, TransactionsAdminController],
  providers: [TransactionCommonService, TransactionUserService, TransactionCreatorService, TransactionAdminService],
  exports: [TransactionCommonService],
})
export class TransactionsModule {}
