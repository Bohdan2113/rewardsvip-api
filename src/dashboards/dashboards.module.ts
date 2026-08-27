import { Module } from '@nestjs/common';
import { DashboardsAdminController } from './controllers/dashboards.admin.controller';
import { DashboardsCreatorController } from './controllers/dashboards.creator.controller';
import { DashboardsAdminService } from './services/dashboards.admin.service';
import { DashboardsCreatorService } from './services/dashboards.creator.service';

@Module({
  imports: [],
  controllers: [DashboardsCreatorController, DashboardsAdminController],
  providers: [DashboardsCreatorService, DashboardsAdminService],
  exports: [DashboardsCreatorService, DashboardsAdminService],
})
export class DashboardsModule {}
