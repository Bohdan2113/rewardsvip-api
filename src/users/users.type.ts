import { User } from '../../libs/common/src/prisma/.generated/client';

export type VerifyEmailJwtPayload = Pick<User, 'id' | 'email'> & { purpose: 'verify-email' };

export type EmailChangeIntentJwtPayload = Pick<User, 'id'> & {
  purpose: 'verify-email-change-intent';
  oldEmail: string;
  newEmail: string;
};

export type VerifyEmailConfirmJwtPayload = VerifyEmailJwtPayload | EmailChangeIntentJwtPayload;
