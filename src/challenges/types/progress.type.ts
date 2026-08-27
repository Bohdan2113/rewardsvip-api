export const ProgressTypes = {
  CASINO: 'WAGER',
  LOGIN: 'LOGIN',
  PROFILE: 'PROFILE',
  LEVEL: 'LEVEL',
} as const;

export type ProgressType = (typeof ProgressTypes)[keyof typeof ProgressTypes];
