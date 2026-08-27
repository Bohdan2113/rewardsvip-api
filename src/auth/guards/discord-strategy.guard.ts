import { ConfigService } from '@app/common/config';
import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { StrategyOptions } from 'passport-oauth2';
import { Prisma, ProviderEnum } from '../../../libs/common/src/prisma/.generated/client';

@Injectable()
export class DiscordStrategyGuard extends AuthGuard(ProviderEnum.DISCORD) implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    super();
  }

  private readonly logger = new Logger(DiscordStrategyGuard.name);

  public async canActivate(context: ExecutionContext): Promise<any> {
    const request = context.switchToHttp().getRequest<Request<{}, {}, {}, StrategyOptions>>();
    const response = context.switchToHttp().getResponse<Response>();

    const callbackURL = new URL(request.session.redirectUrl ?? this.config.get('APP_FE_ORIGIN'));

    try {
      await super.canActivate(context);
      await super.logIn(request);

      const token = await this.jwtService.signAsync<Pick<Prisma.UserModel, 'id'>>(
        { id: request.user!.id },
        { expiresIn: '10s' },
      );

      callbackURL.searchParams.set('token', token);
    } catch (error) {
      if (error instanceof BadRequestException) {
        callbackURL.searchParams.set('oauth_error', btoa(JSON.stringify(error.getResponse())));
      } else if (!(error instanceof UnauthorizedException)) {
        this.logger.error(error);

        const err = new BadRequestException({ code: 'INTERNAL_SERVER_ERROR' });
        callbackURL.searchParams.set('oauth_error', btoa(JSON.stringify(err.getResponse())));
      }
    }

    return response.redirect(HttpStatus.TEMPORARY_REDIRECT, callbackURL.toString());
  }
}
