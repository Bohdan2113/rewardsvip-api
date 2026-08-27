import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { IStrategyOptions, IStrategyOptionsWithRequest, Strategy } from 'passport-local';
import { StrategyOptions } from 'passport-oauth2';
import { ProviderEnum } from '../../../libs/common/src/prisma/.generated/client';
import { LoginUserBody } from '../dto/requests/body/login-user.body';
import { AuthPublicService } from '../services/auth.public.service';

@Injectable()
export class LocalStrategy extends PassportStrategy<typeof Strategy, Express.User>(Strategy, ProviderEnum.LOCAL) {
  constructor(private readonly authService: AuthPublicService) {
    super({
      passReqToCallback: true,
      usernameField: 'username',
      passwordField: 'password',
    } satisfies IStrategyOptionsWithRequest &
      Record<keyof Pick<IStrategyOptions, 'usernameField' | 'passwordField'>, keyof LoginUserBody>);
  }

  public async authenticate(request: Request<{}, {}, LoginUserBody, {}>, options: Partial<StrategyOptions>) {
    return super.authenticate(request, options);
  }

  async validate(request: Request, username: string, password: string) {
    return await this.authService.validateViaUsernameAndPassword(request, username, password);
  }
}
