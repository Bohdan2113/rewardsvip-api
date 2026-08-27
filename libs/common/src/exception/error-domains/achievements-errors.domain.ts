export const AchievementsErrorCodes = {
  ACHIEVEMENT_NOT_FOUND: 'ACHIEVEMENT_NOT_FOUND',
  ACHIEVEMENT_USE_IN_CHALLENGES: 'ACHIEVEMENT_USE_IN_CHALLENGES',
} as const;

export type AchievementsErrorCode = (typeof AchievementsErrorCodes)[keyof typeof AchievementsErrorCodes];
