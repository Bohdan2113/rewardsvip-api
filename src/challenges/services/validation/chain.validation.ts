import { ChainChallengesRestartType, ChainExecutionQuota } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { ChainSettingsResponse } from 'src/challenges/dto/response/settings/chain-settings.response';
import { MetaSystemResponse } from 'src/challenges/dto/response/system/meta.system.response';
import { IChallengeValidationResult } from 'src/challenges/types/chan.validation.types';

@Injectable()
export class ChainValidationService {
  private readonly defaultValidator = (): IChallengeValidationResult => ({
    shouldExecute: true,
    shouldRestart: false,
  });

  private readonly validators: Record<
    ChainExecutionQuota,
    (settings: ChainSettingsResponse, meta: MetaSystemResponse | null) => IChallengeValidationResult
  > = {
    CHALLENGE_PER_DAY: this.validatePerDay.bind(this),
    CHALLENGE_UNLIMITED: this.defaultValidator.bind(this),
  };

  public validateChain(
    settings: ChainSettingsResponse | null,
    meta: MetaSystemResponse | null,
  ): IChallengeValidationResult {
    if (!settings || !meta) {
      return this.defaultValidator();
    }

    const { chainExecutionQuota } = settings;
    const validator = this.validators[chainExecutionQuota] || this.defaultValidator;

    return validator(settings, meta);
  }

  private validatePerDay(settings: ChainSettingsResponse, meta: MetaSystemResponse | null): IChallengeValidationResult {
    const today = DateTime.now().startOf('day');
    const lastDate = meta?.lastComplete ? DateTime.fromJSDate(meta.lastComplete).startOf('day') : today;
    const daysDiff = today.diff(lastDate, 'days').days;

    const shouldRestart = settings.chainType === ChainChallengesRestartType.RESTART_IF_FAILED && daysDiff > 1;

    return {
      shouldExecute: daysDiff >= 1 && !shouldRestart,
      shouldRestart: shouldRestart,
    };
  }
}
