export const WagersErrorCodes = {
  WAGER_CANNOT_BE_LESS_ZERO: 'WAGER_CANNOT_BE_LESS_ZERO',
  CASINO_WAGER_IMPORT_REQUIRES_ADMIN: 'CASINO_WAGER_IMPORT_REQUIRES_ADMIN',
} as const;

export type WagersErrorCode = (typeof WagersErrorCodes)[keyof typeof WagersErrorCodes];
