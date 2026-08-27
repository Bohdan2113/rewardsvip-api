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
import * as Sentry from '@sentry/nestjs';
import { Request, Response } from 'express';
import { Prisma, ProviderEnum } from '../../../libs/common/src/prisma/.generated/client';

@Injectable()
export class KickStrategyGuard extends AuthGuard(ProviderEnum.KICK) implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    super();
  }

  private readonly logger = new Logger(KickStrategyGuard.name);

  public async canActivate(context: ExecutionContext): Promise<any> {
    const request = context.switchToHttp().getRequest<Request>();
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
        Sentry.captureException(error);

        const err = new BadRequestException({ code: 'INTERNAL_SERVER_ERROR' });
        callbackURL.searchParams.set('oauth_error', btoa(JSON.stringify(err.getResponse())));
      }
    }

    return response.redirect(HttpStatus.TEMPORARY_REDIRECT, callbackURL.toString());
  }
}
