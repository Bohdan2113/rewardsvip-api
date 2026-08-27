import { ChallengeType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CasinoProviderSystemResponse } from '../../casinos/dto/responses/casino-provider.system.response';
import { SystemChallengeResponse } from '../dto/response/system/challenge.system.response';

export interface ProgressPayload extends Record<ChallengeType, Record<string, any>> {
  [ChallengeType.WAGER]: WagerPayload;
  [ChallengeType.LOGIN]: LoginPayload;
  [ChallengeType.PROFILE]: ProfilePayload;
  [ChallengeType.LEVEL]: DefaultPayload;
}

type WagerPayload = {
  userId: string;
  value: Decimal;
  providerId: string;
};

type ProfilePayload = {
  userId: string;
  value?: string | number;
  providerId?: ProviderEnum;
};

type LoginPayload = ProfilePayload & {};

type DefaultPayload = {
  userId: string;
  value: number;
  providerId?: ProviderEnum;
};

export interface GroupedChallenges {
  [providerName: string]: {
    casinoProvider: CasinoProviderSystemResponse | null;
    challenges: SystemChallengeResponse[];
  };
}
