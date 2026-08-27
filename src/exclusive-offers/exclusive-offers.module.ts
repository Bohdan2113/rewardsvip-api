import { Module } from '@nestjs/common';
import { FilesModule } from 'src/files/files.module';
import { ExclusiveOffersAdminController } from './controllers/exclusive-offers.admin.controller';
import { ExclusiveOffersCreatorController } from './controllers/exclusive-offers.creator.controller';
import { ExclusiveOffersPublicController } from './controllers/exclusive-offers.public.controller';
import { ExclusiveOffersUserController } from './controllers/exclusive-offers.user.controller';
import { PlatformOffersAdminController } from './controllers/platforms/platforms.admin.controller';
import { PlatformOffersCreatorController } from './controllers/platforms/platforms.creator.controller';
import { PlatformOffersPublicController } from './controllers/platforms/platforms.public.controller';
import { PlatformOffersUserController } from './controllers/platforms/platforms.user.controller';
import { ExclusiveOffersAdminService } from './services/exclusive-offers-admin.service';
import { ExclusiveOffersCreatorService } from './services/exclusive-offers-creator.service';
import { ExclusiveOffersPublicService } from './services/exclusive-offers-public.service';
import { ExclusiveOffersUserService } from './services/exclusive-offers-user.service';
import { ExclusiveOffersNotificationsService } from './services/exclusive-offers.notifications.service';
import { PlatformOffersAdminService } from './services/platform-admin.service';
import { PlatformOffersCreatorService } from './services/platform-creator.service';
import { PlatformOffersPublicService } from './services/platform-public.service';
import { PlatformOffersUserService } from './services/platform-user.service';

@Module({
  imports: [FilesModule],
  controllers: [
    ExclusiveOffersAdminController,
    ExclusiveOffersCreatorController,
    ExclusiveOffersUserController,
    ExclusiveOffersPublicController,
    PlatformOffersCreatorController,
    PlatformOffersAdminController,
    PlatformOffersUserController,
    PlatformOffersPublicController,
  ],
  providers: [
    ExclusiveOffersAdminService,
    ExclusiveOffersCreatorService,
    ExclusiveOffersUserService,
    ExclusiveOffersPublicService,
    PlatformOffersCreatorService,
    PlatformOffersAdminService,
    PlatformOffersUserService,
    PlatformOffersPublicService,
    ExclusiveOffersNotificationsService,
  ],
  exports: [],
})
export class ExclusiveOffersModule {}
