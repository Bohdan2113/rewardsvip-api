import { Injectable } from '@nestjs/common';
import { ChallengeSettingsResponse } from 'src/challenges/dto/response/settings/challenge-settings.response';
import { MetaSystemResponse } from 'src/challenges/dto/response/system/meta.system.response';
import { IChallengeValidationResult } from 'src/challenges/types/chan.validation.types';

@Injectable()
export class ChallengeValidationService {
  private readonly defaultValidator = (): IChallengeValidationResult => ({
    shouldExecute: true,
    shouldRestart: false,
  });

  public validateChallenge(
    settings: ChallengeSettingsResponse | null,
    meta: MetaSystemResponse | null,
  ): IChallengeValidationResult {
    if (!settings || !meta) {
      return this.defaultValidator();
    }

    return this.validateClaimCount(settings, meta);
  }

  private validateClaimCount(
    settings: ChallengeSettingsResponse,
    meta: MetaSystemResponse | null,
  ): IChallengeValidationResult {
    const { maxClaimCount } = settings;

    if (!maxClaimCount || !meta?.claimCount) {
      return this.defaultValidator();
    }

    return {
      shouldExecute: meta.claimCount <= maxClaimCount,
      shouldRestart: false,
    };
  }
}
