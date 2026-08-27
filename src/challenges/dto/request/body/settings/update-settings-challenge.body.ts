import { PartialType } from '@nestjs/swagger';
import { CreateChallengeSettingsBody } from './create-settings-challenge.body';

export class UpdateChallengeSettingsBody extends PartialType(CreateChallengeSettingsBody) {}
