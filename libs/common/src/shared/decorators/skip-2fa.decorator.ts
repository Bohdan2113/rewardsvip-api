import { Reflector } from '@nestjs/core';

export const Skip2FA = Reflector.createDecorator<boolean>();
