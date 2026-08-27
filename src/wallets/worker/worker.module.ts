import { IS_WEB, IS_WORKER } from '@app/common';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module, OnModuleInit } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import { WALLET_RESET_QUEUE } from './constants/worker.constants';
import { WalletWorkerRestoreService } from './wallet-worker-restore.service';
import { WalletWorkerService } from './wallet-worker.service';
import { WalletResetWorker } from './wallet.worker';

@Module({
  imports: [
    BullModule.registerQueue({
      name: WALLET_RESET_QUEUE,
      defaultJobOptions: {
        attempts: 2,
        backoff: { delay: 10000, type: 'exponential' },
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
      },
    }),
    BullBoardModule.forFeature({
      name: WALLET_RESET_QUEUE,
      adapter: BullMQAdapter,
    }),
  ],
  // WalletResetWorker (BullMQ consumer) runs only on the worker role.
  providers: [...(IS_WORKER ? [WalletResetWorker] : []), WalletWorkerService, WalletWorkerRestoreService],
  exports: [WalletWorkerService],
})
export class WalletWorkerModule implements OnModuleInit {
  constructor(private readonly walletWorkerRestoreService: WalletWorkerRestoreService) {}

  async onModuleInit() {
    // The scheduler restore re-registers repeatable reset jobs; worker role only.
    if (IS_WEB) return;
    await this.walletWorkerRestoreService.restoreResetWorkerScheduler();
  }
}
