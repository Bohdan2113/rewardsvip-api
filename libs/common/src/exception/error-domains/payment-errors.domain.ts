export const PaymentErrorCodes = {
  INSUFFICIENT_FUNDS: 'PAYMENT_INSUFFICIENT_FUNDS',
  INVALID_CARD: 'PAYMENT_INVALID_CARD',
} as const;

export type PaymentErrorCode = (typeof PaymentErrorCodes)[keyof typeof PaymentErrorCodes];
