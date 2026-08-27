import { Module } from '@nestjs/common';
import { WaitlistAdminController } from './controllers/waitlist.admin.controller';
import { WaitlistUserController } from './controllers/waitlist.user.controller';
import { WaitlistAdminService } from './services/waitlist.admin.service';
import { WaitlistUserService } from './services/waitlist.user.service';

@Module({
  controllers: [WaitlistUserController, WaitlistAdminController],
  providers: [WaitlistAdminService, WaitlistUserService],
})
export class WaitlistModule {}
