import { OmitType } from '@nestjs/swagger';
import { UpdateChallengeBody } from './update-challenge.body';

export class UpdateChallengeAdminBody extends OmitType(UpdateChallengeBody, ['achievementsId'] as const) {}
