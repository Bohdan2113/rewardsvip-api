import { UserReference, UserRole } from '../libs/common/src/prisma/.generated/client';

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    source?: UserRole;
    reference?: UserReference;
    redirectUrl?: string;
    twoFactorVerified?: boolean;
  }
}

export {};
