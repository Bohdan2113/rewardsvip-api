import { ApiProperty, PickType } from '@nestjs/swagger';
import { CreateChallengeBody } from '../../create-challenge.body';
import { IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class ChallengeLevelBody extends PickType(CreateChallengeBody, [
  'title',
  'description',
  'rewardAmount',
  'achievementsId',
  'challengeTemplateId',
  'type',
  'imgUrl',
  'primaryColor',
  'gradientColor',
  'cashBonus',
]) {
  @ApiProperty({
    description: 'Target Level',
    example: 10,
    required: true,
  })
  @IsInt()
  @Type(() => Number)
  public readonly targetLevel!: number;
}
