import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module';
import { EventsAdminController } from './controllers/events.admin.controller';
import { EventsCreatorController } from './controllers/events.creator.controller';
import { EventsPublicController } from './controllers/events.public.controller';
import { EventsUserController } from './controllers/events.user.controller';
import { EventsAdminService } from './services/events.admin.service';
import { EventsCreatorService } from './services/events.creator.service';
import { EventsNotificationsService } from './services/events.notifications.service';
import { EventsPublicService } from './services/events.public.service';
import { EventsUserService } from './services/events.user.service';

@Module({
  imports: [FilesModule],
  controllers: [EventsAdminController, EventsCreatorController, EventsUserController, EventsPublicController],
  providers: [
    EventsAdminService,
    EventsCreatorService,
    EventsUserService,
    EventsPublicService,
    EventsNotificationsService,
  ],
  exports: [EventsAdminService, EventsCreatorService, EventsUserService, EventsPublicService],
})
export class EventsModule {}
