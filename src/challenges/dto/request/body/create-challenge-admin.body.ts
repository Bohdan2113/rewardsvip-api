import { OmitType } from '@nestjs/swagger';
import { CreateChallengeBody } from './create-challenge.body';

export class CreateChallengeAdminBody extends OmitType(CreateChallengeBody, ['achievementsId'] as const) {}
