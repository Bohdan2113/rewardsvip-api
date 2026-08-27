import { Module } from '@nestjs/common';
import { SubscriptionsAdminController } from './controllers/subscriptions.admin.controller';
import { SubscriptionsCreatorController } from './controllers/subscriptions.creator.controller';
import { SubscriptionsUserController } from './controllers/subscriptions.user.controller';
import { SubscriptionsAdminService } from './services/subscriptions.admin.service';
import { SubscriptionsCreatorService } from './services/subscriptions.creator.service';
import { SubscriptionsUserService } from './services/subscriptions.user.service';

@Module({
  imports: [],
  controllers: [SubscriptionsCreatorController, SubscriptionsAdminController, SubscriptionsUserController],
  providers: [SubscriptionsCreatorService, SubscriptionsAdminService, SubscriptionsUserService],
  exports: [SubscriptionsCreatorService, SubscriptionsAdminService, SubscriptionsUserService],
})
export class SubscriptionsModule {}
