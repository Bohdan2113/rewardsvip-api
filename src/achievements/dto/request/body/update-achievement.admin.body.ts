import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { UpdateAchievementCreatorBody } from './update-achievement.creator.body';

export class UpdateAchievementAdminBody extends PartialType(UpdateAchievementCreatorBody) {
  @ApiProperty({ example: 1, description: 'Resource identifier' })
  @Type(() => String)
  @IsUUID('all')
  public creatorId!: string;
}
