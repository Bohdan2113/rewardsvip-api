import { PickType } from '@nestjs/swagger';
import { CreateChallengeBody } from '../../create-challenge.body';

export class ChallengeProfileBody extends PickType(CreateChallengeBody, [
  'title',
  'description',
  'rewardAmount',
  'achievementsId',
  'challengeTemplateId',
  'type',
  'imgUrl',
  'gradientColor',
  'primaryColor',
  'cashBonus',
]) {}
