import { Module } from '@nestjs/common';
import { SupportTicketsModule } from '../support-tickets/support-tickets.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { OrdersAdminController } from './controllers/orders.admin.controller';
import { OrdersCreatorController } from './controllers/orders.creator.controller';
import { OrdersUserController } from './controllers/orders.user.controller';
import { OrdersAdminService } from './services/orders.admin.service';
import { OrdersCreatorService } from './services/orders.creator.service';
import { StoresNotificationsService } from './services/orders.notifications.service';
import { OrdersUserService } from './services/orders.user.service';

@Module({
  imports: [TransactionsModule, SupportTicketsModule],
  controllers: [OrdersUserController, OrdersCreatorController, OrdersAdminController],
  providers: [OrdersUserService, OrdersCreatorService, OrdersAdminService, StoresNotificationsService],
  exports: [OrdersUserService, OrdersCreatorService, OrdersAdminService, StoresNotificationsService],
})
export class OrdersModule {}
