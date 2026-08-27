import { User } from '../../libs/common/src/prisma/.generated/client';

export type ResetPasswordJwtPayload = Pick<User, 'id' | 'email'> & { purpose: 'reset-password' };
