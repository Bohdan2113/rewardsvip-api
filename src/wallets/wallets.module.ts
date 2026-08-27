import { Module } from '@nestjs/common';
import { WalletAdminController } from './controllers/wallets.admin.controller';
import { WalletCreatorController } from './controllers/wallets.creator.controller';
import { WalletUserController } from './controllers/wallets.user.controller';
import { WalletsAdminService } from './services/wallets.admin.service';
import { WalletsCreatorService } from './services/wallets.creator.service';
import { WalletsUserService } from './services/wallets.user.service';
import { WalletWorkerModule } from './worker/worker.module';

@Module({
  imports: [WalletWorkerModule],
  controllers: [WalletAdminController, WalletCreatorController, WalletUserController],
  providers: [WalletsAdminService, WalletsCreatorService, WalletsUserService],
  exports: [WalletsAdminService, WalletsCreatorService, WalletsUserService],
})
export class WalletsModule {}
