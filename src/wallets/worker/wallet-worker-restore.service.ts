import { PrismaService } from '@app/common';
import { Injectable } from '@nestjs/common';
import { WalletWorkerService } from './wallet-worker.service';

@Injectable()
export class WalletWorkerRestoreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletWorkerService: WalletWorkerService,
  ) {}

  public async restoreResetWorkerScheduler(): Promise<void> {
    const settings = await this.prisma.$.walletCreatorSettings.findMany({
      select: { id: true, task: true, store: { select: { slug: true, ownerId: true } } },
    });

    await Promise.all(settings.map((set) => this.walletWorkerService.addQueueScheduler(set.store.ownerId!, set)));
  }
}
