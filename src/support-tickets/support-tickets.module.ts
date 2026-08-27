import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module';
import { SupportTicketsAdminController } from './controllers/support-tickets.admin.controller';
import { SupportTicketsCreatorController } from './controllers/support-tickets.creator.controller';
import { SupportTicketsUserController } from './controllers/support-tickets.user.controller';
import { SupportTicketsAdminService } from './services/support-tickets.admin.service';
import { SupportTicketsCreatorService } from './services/support-tickets.creator.service';
import { SupportTicketsUserService } from './services/support-tickets.user.service';
import { SupportTicketsCategoryAdminController } from './controllers/support-tickets-category.admin.controller';
import { SupportTicketsCategoryAdminService } from './services/support-tickets-category.admin.service';
import { SupportTicketsCategoryUserController } from './controllers/support-tickets-category.user.controller';
import { SupportTicketsCategoryUserService } from './services/support-tickets-category.user.service';
import { SupportTicketsCategoryCreatorController } from './controllers/support-tickets-category.creator.controller';
import { SupportTicketsCategoryCreatorService } from './services/support-tickets-category.creator.service';
import { SupportTicketsNotificationsService } from './services/support-tickets.notifications.service';

@Module({
  imports: [FilesModule],
  controllers: [
    SupportTicketsUserController,
    SupportTicketsCreatorController,
    SupportTicketsAdminController,
    SupportTicketsCategoryAdminController,
    SupportTicketsCategoryUserController,
    SupportTicketsCategoryCreatorController,
  ],
  providers: [
    SupportTicketsUserService,
    SupportTicketsCreatorService,
    SupportTicketsAdminService,
    SupportTicketsNotificationsService,
    SupportTicketsCategoryAdminService,
    SupportTicketsCategoryUserService,
    SupportTicketsCategoryCreatorService,
  ],
  exports: [SupportTicketsUserService, SupportTicketsCreatorService, SupportTicketsAdminService],
})
export class SupportTicketsModule {}
