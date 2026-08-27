import { applyDecorators } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiHeaders } from '@nestjs/swagger';
import { StaffPermission } from '../../prisma/.generated/client';

export const StaffPermissions = Reflector.createDecorator<StaffPermission[]>();

export const AllowedStaffPermissions = (permissions: StaffPermission[]) => {
  return applyDecorators(
    StaffPermissions(permissions),
    ApiHeaders([{ name: 'As-Creator-Id', description: 'Send creator ID for make request as Staff or Admin' }]),
  );
};
