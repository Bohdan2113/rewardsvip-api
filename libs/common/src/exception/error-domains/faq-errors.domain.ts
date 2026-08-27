export const FaqErrorCodes = {
  INSUFFICIENT_FUNDS: 'FAQ_NOT_FOUND',
} as const;

export type FaqErrorCode = (typeof FaqErrorCodes)[keyof typeof FaqErrorCodes];
