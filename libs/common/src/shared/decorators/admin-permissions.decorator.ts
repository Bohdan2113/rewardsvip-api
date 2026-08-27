import { applyDecorators } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminPermission } from '../../prisma/.generated/client';

export const AdminPermissions = Reflector.createDecorator<AdminPermission[]>();

export const AllowedAdminPermissions = (permissions: AdminPermission[]) => {
  return applyDecorators(AdminPermissions(permissions));
};
