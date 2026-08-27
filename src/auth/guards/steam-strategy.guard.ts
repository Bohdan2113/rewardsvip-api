import { ConfigService } from '@app/common';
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
import { Prisma, ProviderEnum } from '../../../libs/common/src/prisma/.generated/client';

@Injectable()
export class SteamAuthGuard extends AuthGuard(ProviderEnum.STEAM) implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
  ) {
    super();
  }

  private readonly logger = new Logger(SteamAuthGuard.name);

  public async canActivate(context: ExecutionContext): Promise<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    // ! DO NOT DELETE THIS ROW FOR PREVENT VULNERABILITY !
    if (request.path.includes('/return') || Object.keys(request.query).some((key) => key.startsWith('openid.'))) {
      await this.validateOpenIdCallback(request);
    }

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

  /**
   * @description Validate OpenID callback to prevent fake server vulnerability
   * @see https://github.com/scholtzm/steam-fake-openid-provider
   * @see https://github.com/liamcurry/passport-steam/pull/120
   */
  private validateOpenIdCallback(request: Request): void {
    if (Object.keys(request.query).some((key) => key.match(/[^._A-z]/))) {
      throw new BadRequestException({ code: 'AUTH_INVALID_SIGNATURE' });
    }

    if (Object.values(request.query).some((value) => typeof value === 'object')) {
      throw new BadRequestException({ code: 'AUTH_INVALID_SIGNATURE' });
    }

    const validations = [
      { param: 'openid.ns', prefix: 'http://specs.openid.net/auth/' },
      { param: 'openid.identity', prefix: 'https://steamcommunity.com/openid/' },
      { param: 'openid.claimed_id', prefix: 'https://steamcommunity.com/openid/' },
      { param: 'openid.op_endpoint', prefix: 'https://steamcommunity.com/openid/' },
    ];

    for (const { param, prefix } of validations) {
      if (!String(request.query[param]).startsWith(prefix)) {
        throw new BadRequestException({ code: 'AUTH_INVALID_SIGNATURE' });
      }
    }
  }
}
