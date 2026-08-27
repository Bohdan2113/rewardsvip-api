import { PickType } from '@nestjs/swagger';
import { CreateChallengeBody } from '../../create-challenge.body';

export class ChallengeLoginBody extends PickType(CreateChallengeBody, [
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
]) {}
