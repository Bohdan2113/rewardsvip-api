import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { CreateAchievementCreatorBody } from './create-achievement.creator.body';

export class CreateAchievementAdminBody extends CreateAchievementCreatorBody {
  @ApiProperty({ example: 1, description: 'Resource identifier' })
  @Type(() => String)
  @IsUUID('all')
  public creatorId!: string;
}
