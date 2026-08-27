export const ChallengesSettingsCodes = {
  SETTINGS_NOT_FOUND: 'CHALLENGES_SETTINGS_NOT_FOUND',
  SETTINGS_EXIST: 'CHALLENGES_SETTINGS_EXIST',
} as const;

export type ChallengesSettingsCode = (typeof ChallengesSettingsCodes)[keyof typeof ChallengesSettingsCodes];
