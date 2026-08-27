import { Global, Module } from '@nestjs/common';
import { NotificationsUserController } from './controllers/notifications.user.controller';
import { NotificationsCommonService } from './services/notifications.common.service';
import { NotificationsUserService } from './services/notifications.user.service';

@Global()
@Module({
  imports: [],
  controllers: [NotificationsUserController],
  providers: [NotificationsCommonService, NotificationsUserService],
  exports: [NotificationsCommonService, NotificationsUserService],
})
export class NotificationsModule {}
