import { CasinoProviderSystemResponse } from '../../casinos/dto/responses/casino-provider.system.response';
import { ChallengeChainChallengeResponse } from '../dto/response/chain/challenge.chain.response';
import { ChainSettingsResponse } from '../dto/response/settings/chain-settings.response';
import { MetaSystemResponse } from '../dto/response/system/meta.system.response';
import { UserChallengeProgressResponse } from '../dto/response/user-challenge-progress.response';

export type ChallengesProgress = {
  order: number;
  casinoProvider: CasinoProviderSystemResponse | null;
  provider: string;
  challengeId: string;
  progress: UserChallengeProgressResponse;
};

export type ChallengeEntry = {
  targetAmount: string;
  targetLevel: number | null;
  challenges: ChallengesProgress[];
  chainChallenges: ChallengeChainChallengeResponse[];
  settings: ChainSettingsResponse | null;
  meta: MetaSystemResponse | null;
};

export type ChainGroup = {
  chainId: string;
  settings: ChainSettingsResponse | null;
  challenges: ChallengeEntry[];
};

export type ChainMap = {
  targetAmount: string;
  targetLevel: number | null;
  chainId: string;
  settings: ChainSettingsResponse | null;
  challenges: ChallengesProgress[];
  chainChallenges: ChallengeChainChallengeResponse[];
  meta: MetaSystemResponse | null;
};

export type ChallengeResult = {
  chainId?: string;
  challenge: { targetAmount: string; targetLevel: number | null };
  challengeId: string;
  provider: string;
  casinoProvider: CasinoProviderSystemResponse | null;
  progress: UserChallengeProgressResponse[];
};
