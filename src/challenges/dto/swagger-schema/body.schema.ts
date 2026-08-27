import { getSchemaPath } from '@nestjs/swagger';
import { ChallengeDiscordBody } from '../request/body/providers/external/discord.body';
import { ChallengeKickBody } from '../request/body/providers/external/kick.body';
import { ChallengeOtherBody } from '../request/body/providers/external/other.body';
import { ChallengeTwitchBody } from '../request/body/providers/external/twitch.body';
import { AutoReviewBody } from '../request/body/review/auto-review.body';
import { ManualReviewBody } from '../request/body/review/manual-review.body';
import { ChallengeWagerBody } from '../request/body/providers/external/wager.body';
import { ChallengeLevelBody } from '../request/body/providers/internal/level.body';
import { ChallengeLoginBody } from '../request/body/providers/internal/login.body';
import { ChallengeProfileBody } from '../request/body/providers/internal/profile.body';

export const ChallengeCreateSchema = {
  schema: {
    oneOf: [
      { $ref: getSchemaPath(ChallengeDiscordBody) },
      { $ref: getSchemaPath(ChallengeKickBody) },
      { $ref: getSchemaPath(ChallengeOtherBody) },
      { $ref: getSchemaPath(ChallengeTwitchBody) },
      { $ref: getSchemaPath(ChallengeWagerBody) },
      { $ref: getSchemaPath(ChallengeLevelBody) },
      { $ref: getSchemaPath(ChallengeLoginBody) },
      { $ref: getSchemaPath(ChallengeProfileBody) },
    ],
  },
};

export const ChallengeReviewSchema = {
  schema: {
    oneOf: [{ $ref: getSchemaPath(AutoReviewBody) }, { $ref: getSchemaPath(ManualReviewBody) }],
  },
};
