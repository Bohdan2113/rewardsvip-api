export const ExclusiveOffersErrorCodes = {
  PLATFORM_EXIST: 'EXCLUSIVE_OFFERS_PLATFORM_EXIST',
  PLATFORM_NOT_FOUND: 'EXCLUSIVE_OFFERS_PLATFORM_NOT_FOUND',
  OFFER_NOT_FOUND: 'EXCLUSIVE_OFFERS_NOT_FOUND',
} as const;

export type ExclusiveOffersErrorCode = (typeof ExclusiveOffersErrorCodes)[keyof typeof ExclusiveOffersErrorCodes];
