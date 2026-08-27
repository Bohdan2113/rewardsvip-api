import { Module } from '@nestjs/common';
import { ChallengesModule } from 'src/challenges/challenges.module';
import { CreatorsModule } from '../creators/creators.module';
import { FilesModule } from '../files/files.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { UsersAdminController } from './controllers/users.admin.controller';
import { UsersCreatorController } from './controllers/users.creator.controller';
import { UsersUserController } from './controllers/users.user.controller';
import { UsersAdminService } from './services/users.admin.service';
import { UsersCreatorService } from './services/users.creator.service';
import { UsersNotificationsService } from './services/users.notifications.service';
import { UsersUserService } from './services/users.user.service';

@Module({
  imports: [FilesModule, TransactionsModule, CreatorsModule, ChallengesModule],
  controllers: [UsersAdminController, UsersCreatorController, UsersUserController],
  providers: [UsersAdminService, UsersCreatorService, UsersUserService, UsersNotificationsService],
  exports: [UsersAdminService, UsersCreatorService, UsersUserService],
})
export class UsersModule {}
