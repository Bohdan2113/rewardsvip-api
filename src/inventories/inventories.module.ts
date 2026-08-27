import { Module } from '@nestjs/common';
import { InventoriesAdminController } from 'src/inventories/controllers/inventories.admin.controller';
import { TransactionsModule } from '../transactions/transactions.module';
import { InventoriesCreatorController } from './controllers/inventories.creator.controller';
import { InventoriesUserController } from './controllers/inventories.user.controller';
import { InventoriesAdminService } from './services/inventories.admin.service';
import { InventoriesCreatorService } from './services/inventories.creator.service';
import { InventoriesUserService } from './services/inventories.user.service';

@Module({
  imports: [TransactionsModule],
  controllers: [InventoriesUserController, InventoriesCreatorController, InventoriesAdminController],
  providers: [InventoriesUserService, InventoriesCreatorService, InventoriesAdminService],
  exports: [InventoriesUserService, InventoriesCreatorService, InventoriesAdminService],
})
export class InventoriesModule {}
