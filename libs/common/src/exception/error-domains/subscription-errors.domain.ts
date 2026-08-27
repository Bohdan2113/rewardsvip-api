export const SubscriptionErrorCodes = {
  SUBSCRIPTION_NOT_FOUND: 'SUBSCRIPTION_NOT_FOUND',
  SUBSCRIPTION_NOTE_NOT_FOUND: 'SUBSCRIPTION_NOTE_NOT_FOUND',
  NOT_SUBSCRIBER: 'SUBSCRIPTION_NOT_SUBSCRIBER',
} as const;

export type SubscriptionErrorCode = (typeof SubscriptionErrorCodes)[keyof typeof SubscriptionErrorCodes];
