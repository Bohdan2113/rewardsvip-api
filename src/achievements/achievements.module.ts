import { Module } from '@nestjs/common';
import { FilesModule } from 'src/files/files.module';
import { AchievementsAdminController } from './controllers/achievements.admin.controller';
import { AchievementsCreatorController } from './controllers/achievements.creator.controller';
import { AchievementsUserController } from './controllers/achievements.user.controller';
import { AchievementsAdminService } from './services/achievements.admin.service';
import { AchievementsCommonService } from './services/achievements.common.service';
import { AchievementsCreatorService } from './services/achievements.creator.service';
import { AchievementsUserService } from './services/achievements.user.service';

@Module({
  imports: [FilesModule],
  controllers: [AchievementsCreatorController, AchievementsAdminController, AchievementsUserController],
  providers: [AchievementsCreatorService, AchievementsCommonService, AchievementsUserService, AchievementsAdminService],
  exports: [AchievementsCommonService],
})
export class AchievementsModule {}
