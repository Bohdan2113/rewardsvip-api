import { Module } from '@nestjs/common';
import { StaffsCreatorController } from './controllers/staffs.creator.controller';
import { StaffsCreatorService } from './services/staffs.creator.service';
import { StaffsAdminController } from './controllers/staffs.admin.controller';
import { StaffsAdminService } from './services/staffs.admin.service';

@Module({
  imports: [],
  controllers: [StaffsCreatorController, StaffsAdminController],
  providers: [StaffsCreatorService, StaffsAdminService],
  exports: [StaffsCreatorService],
})
export class StaffsModule {}
