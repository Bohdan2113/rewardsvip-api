import { applyDecorators } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiCookieAuth } from '@nestjs/swagger/dist/decorators';
import { UserRole } from '../../prisma/.generated/client';

export const Roles = Reflector.createDecorator<UserRole[]>();

export const AllowedRoles = (roles: UserRole[]) => {
  return applyDecorators(Roles(roles), ApiCookieAuth());
};
