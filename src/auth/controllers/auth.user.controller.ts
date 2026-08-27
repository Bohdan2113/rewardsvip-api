import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Get, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { SessionData } from 'express-session';
import { OAuthCommonResponse } from 'src/auth/dto/responses/oauth.common.response';
import { ConfigService } from '../../../libs/common/src';
import { ProviderEnum, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { Skip2FA } from '../../../libs/common/src/shared/decorators/skip-2fa.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { TwoFactorBackupCodeBody } from '../dto/requests/body/two-factor-backup-code.body';
import { TwoFactorCodeBody } from '../dto/requests/body/two-factor-code.user.body';
import { SetupTwoFactorUserResponse } from '../dto/responses/setup-two-factor.user.response';
import { AuthGuard } from '../guards/auth.guard';
import { AuthUserService } from '../services/auth.user.service';

@ApiTags('Auth [AS USER]')
@Controller('/common/auth')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class AuthUserController {
  constructor(
    private readonly config: ConfigService,
    private readonly authService: AuthUserService,
  ) {}

  @ApiOperation({ summary: 'Logout' })
  @Post('/logout')
  @Skip2FA()
  @AllowedRoles([UserRole.USER, UserRole.ADMIN, UserRole.CREATOR])
  public async logout(@Req() request: Request, @Res() response: Response) {
    const session = this.config.getSessionOptions();
    const cookie = this.config.getCookiesOptions();

    request.logOut(() => request.session.destroy(() => {}));
    response.clearCookie(session.name!, cookie).sendStatus(HttpStatus.OK);
  }

  @ApiOperation({ summary: 'Setup TOTP 2FA' })
  @TransformResponse(SetupTwoFactorUserResponse)
  @Get('/two-factor/topt/setup')
  public async setupToptTwoFactor(@User() user: Express.User): Promise<SetupTwoFactorUserResponse> {
    return await this.authService.setupToptTwoFactor(user.id);
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Enable TOPT 2FA' })
  @Post('/two-factor/topt/enable')
  public async enableToptTwoFactor(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorCodeBody,
  ): Promise<void> {
    await this.authService.enableToptTwoFactor(user.id, body.code);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: true });
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Disable TOPT 2FA' })
  @Post('/two-factor/topt/disable')
  public async disableToptTwoFactor(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorCodeBody,
  ): Promise<void> {
    await this.authService.disableToptTwoFactor(user.id, body.code);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: false });
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Verify TOPT 2FA' })
  @Post('/two-factor/topt/verify')
  @Skip2FA()
  public async verifyToptTwoFactor(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorCodeBody,
  ): Promise<void> {
    await this.authService.verifyToptTwoFactor(user.id, body.code);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: true });
  }

  @ApiOperation({ summary: 'Verify TOPT 2FA backup' })
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @Post('/two-factor/topt/verify-backup')
  @Skip2FA()
  public async verifyToptBackupCode(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorBackupCodeBody,
  ) {
    await this.authService.verifyToptBackupCode(user.id, body.backupCode);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: true });
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Disable TOPT 2FA by backup code' })
  @Post('/two-factor/topt/disable-by-backup')
  public async disableToptByBackupCode(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorBackupCodeBody,
  ): Promise<void> {
    await this.authService.disableToptByBackupCode(user.id, body.backupCode);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: false });
  }

  @ApiOperation({ summary: 'Send EMAIL 2FA' })
  @Post('/two-factor/email/send')
  @Skip2FA()
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async sendEmailTwoFactorCode(@User() user: Express.User) {
    return await this.authService.sendEmailTwoFactorCode(user.id);
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Enable EMAIL 2FA' })
  @Post('/two-factor/email/enable')
  public async enableEmailTwoFactor(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorCodeBody,
  ): Promise<void> {
    await this.authService.enableEmailTwoFactor(user.id, body.code);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: true });
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Disable EMAIL 2FA' })
  @Post('/two-factor/email/disable')
  public async disableEmailTwoFactor(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorCodeBody,
  ): Promise<void> {
    await this.authService.disableEmailTwoFactor(user.id, body.code);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: false });
  }

  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  @ApiOperation({ summary: 'Verify EMAIL 2FA' })
  @Post('/two-factor/email/verify')
  @Skip2FA()
  public async verifyEmailTwoFactorCode(
    @Req() request: Request,
    @User() user: Express.User,
    @Body() body: TwoFactorCodeBody,
  ): Promise<void> {
    await this.authService.verifyEmailTwoFactorCode(user.id, body.code);
    Object.assign<SessionData, Partial<SessionData>>(request.session, { twoFactorVerified: true });
  }

  @ApiOperation({ summary: 'Disconnect Discord' })
  @TransformResponse(OAuthCommonResponse)
  @Post('/login/discord/disconnect')
  public async disconnectDiscord(@User() user: Express.User): Promise<OAuthCommonResponse> {
    return await this.authService.disconnectOAuthToken(user.id, ProviderEnum.DISCORD);
  }

  @ApiOperation({ summary: 'Disconnect Kick' })
  @TransformResponse(OAuthCommonResponse)
  @Post('/login/kick/disconnect')
  public async disconnectKick(@User() user: Express.User): Promise<OAuthCommonResponse> {
    return await this.authService.disconnectOAuthToken(user.id, ProviderEnum.KICK);
  }

  @ApiOperation({ summary: 'Disconnect Steam' })
  @TransformResponse(OAuthCommonResponse)
  @Post('/login/steam/disconnect')
  public async disconnectSteam(@User() user: Express.User): Promise<OAuthCommonResponse> {
    return await this.authService.disconnectOAuthToken(user.id, ProviderEnum.STEAM);
  }

  @ApiOperation({ summary: 'Disconnect Twitch' })
  @TransformResponse(OAuthCommonResponse)
  @Post('/login/twitch/disconnect')
  public async disconnectTwitch(@User() user: Express.User): Promise<OAuthCommonResponse> {
    return await this.authService.disconnectOAuthToken(user.id, ProviderEnum.TWITCH);
  }

  @ApiOperation({ summary: 'Disconnect Google' })
  @TransformResponse(OAuthCommonResponse)
  @Post('/login/google/disconnect')
  public async disconnectGoogle(@User() user: Express.User): Promise<OAuthCommonResponse> {
    return await this.authService.disconnectOAuthToken(user.id, ProviderEnum.GOOGLE);
  }
}
