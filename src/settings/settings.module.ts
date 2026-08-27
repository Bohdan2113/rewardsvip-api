import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module';
import { SettingsCreatorController } from './controllers/settings.creator.controller';
import { SettingsCreatorService } from './services/settings.creator.service';
import { SettingsAdminController } from './controllers/settings.admin.controller';
import { SettingsAdminService } from './services/settings.admin.service';

@Module({
  imports: [FilesModule],
  controllers: [SettingsCreatorController, SettingsAdminController],
  providers: [SettingsCreatorService, SettingsAdminService],
  exports: [SettingsCreatorService],
})
export class SettingsModule {}
