import { Prisma, StaffPermission } from '@app/common/prisma/.generated/client';
import { UserCommonResponse } from '../src/auth/dto/responses/user.common.response';

declare global {
  namespace Express {
    interface User extends UserCommonResponse {}
    interface Staff extends Pick<Prisma.StaffModel, 'id'> {
      permissions: StaffPermission[];
    }

    export interface Request {
      user?: Express.User;
      staff?: Express.Staff;
    }
  }
}

export {};
