export const WaitlistErrorCodes = {
  CONTACT_EXIST: 'CONTACT_EXIST',
  CONTACT_NOT_FOUND: 'CONTACT_NOT_FOUND',
} as const;

export type WaitlistErrorCode = (typeof WaitlistErrorCodes)[keyof typeof WaitlistErrorCodes];
