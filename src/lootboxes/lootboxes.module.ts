import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { WalletsModule } from '../wallets/wallets.module';
import { LootboxesAdminController } from './controllers/lootboxes.admin.controller';
import { LootboxesCreatorController } from './controllers/lootboxes.creator.controller';
import { LootboxesPublicController } from './controllers/lootboxes.public.controller';
import { LootboxesUserController } from './controllers/lootboxes.user.controller';
import { LootboxesAdminService } from './services/lootboxes.admin.service';
import { LootboxesCommonService } from './services/lootboxes.common.service';
import { LootboxesCreatorService } from './services/lootboxes.creator.service';
import { LootboxesNotificationsService } from './services/lootboxes.notifications.service';
import { LootboxesPublicService } from './services/lootboxes.public.service';
import { LootboxesUserService } from './services/lootboxes.user.service';

@Module({
  imports: [FilesModule, WalletsModule, TransactionsModule],
  controllers: [
    LootboxesAdminController,
    LootboxesCreatorController,
    LootboxesUserController,
    LootboxesPublicController,
  ],
  providers: [
    LootboxesCommonService,
    LootboxesAdminService,
    LootboxesCreatorService,
    LootboxesUserService,
    LootboxesPublicService,
    LootboxesNotificationsService,
  ],
  exports: [
    LootboxesCommonService,
    LootboxesAdminService,
    LootboxesCreatorService,
    LootboxesUserService,
    LootboxesPublicService,
  ],
})
export class LootboxesModule {}
