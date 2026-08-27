import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiConsumes, ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { CheckExistsUserPublicBody } from '../dto/requests/body/check-exists-user.public.body';
import { LoginUserBody } from '../dto/requests/body/login-user.body';
import { OAuthInitStatePublicBody } from '../dto/requests/body/oauth-init-token.public.body';
import { RegisterUserBody } from '../dto/requests/body/register-user.body';
import { ResetPasswordConfirmPublicBody } from '../dto/requests/body/reset-password-confirm.public.body';
import { ResetPasswordSendPublicBody } from '../dto/requests/body/reset-password-send.public.body';
import { OAuthApplyTokenPublicQuery } from '../dto/requests/query/oauth-apply-token.public.query';
import { CheckExistsUserCommonResponse } from '../dto/responses/check-exists-user.common.response';
import { OAuthTokenPublicResponse } from '../dto/responses/oauth-token.public.response';
import { UserCommonResponse } from '../dto/responses/user.common.response';
import { DiscordStrategyGuard } from '../guards/discord-strategy.guard';
import { GoogleStrategyGuard } from '../guards/google-strategy.guard';
import { KickStrategyGuard } from '../guards/kick-strategy.guard';
import { LocalAuthGuard } from '../guards/local-strategy.guard';
import { SteamAuthGuard } from '../guards/steam-strategy.guard';
import { TwitchStrategyGuard } from '../guards/twitch-strategy.guard';
import { SessionInterceptor } from '../interceptors/session.interceptor';
import { AuthPublicService } from '../services/auth.public.service';

@SkipAuth()
@ApiTags('Auth [AS PUBLIC]')
@Controller('/common/auth')
export class AuthPublicController {
  constructor(private readonly authService: AuthPublicService) {}

  @ApiOperation({ summary: 'Register' })
  @HttpCode(HttpStatus.OK)
  @Post('/register')
  @UseInterceptors(SessionInterceptor)
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async register(@Body() payload: RegisterUserBody, @Req() request: Request, @Res() response: Response) {
    const user = await this.authService.registerUserViaUsername(request, payload);
    await request.logIn(user, () => request.session.save(() => response.sendStatus(HttpStatus.OK)));
  }

  @ApiOperation({ summary: 'Login via email' })
  @UseGuards(LocalAuthGuard)
  @TransformResponse(UserCommonResponse)
  @UseInterceptors(SessionInterceptor)
  @Post('/login')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async login(@Body() _body: LoginUserBody, @User() user: Express.User): Promise<UserCommonResponse> {
    return user;
  }

  @ApiOperation({ summary: 'Init OAuth token' })
  @Post('/login/oauth/init-token')
  @TransformResponse(OAuthTokenPublicResponse)
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async initOAuthToken(
    @Body() body: OAuthInitStatePublicBody,
    @Req() req: Request,
  ): Promise<OAuthTokenPublicResponse> {
    return { token: await this.authService.initOAuthToken(body, req) };
  }

  @ApiOperation({ summary: 'Apply OAuth token' })
  @Post('/login/oauth/apply-token')
  @UseInterceptors(SessionInterceptor)
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async applyOAuthToken(
    @Body() body: OAuthApplyTokenPublicQuery,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    await this.authService.applyOAuthToken(body.token, req, res);
  }

  @ApiOperation({
    summary: 'Log in to the system via Discord',
    description: 'Just redirect the user to this page from the client site',
    externalDocs: { url: 'https://www.passportjs.org/packages/passport-discord' },
  })
  @UseGuards(DiscordStrategyGuard)
  @Get('/login/discord')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async loginViaDiscord(@Query() query: OAuthApplyTokenPublicQuery) {
    void query;
  }

  @ApiOperation({
    summary: 'User redirect page after successful authorization via Discord.',
    description: 'Service endpoint that does not require interaction with the frontend developers',
    externalDocs: { url: 'https://discord.com/developers/docs/topics/oauth2' },
  })
  @ApiExcludeEndpoint()
  @UseGuards(DiscordStrategyGuard)
  @Get('/login/discord/callback')
  public async loginViaDiscordCallback() {}

  @ApiOperation({
    summary: 'Log in to the system via Kick',
    description: 'Just redirect the user to this page from the client site',
    externalDocs: { url: 'https://docs.kick.com/getting-started/generating-tokens-oauth2-flow' },
  })
  @UseGuards(KickStrategyGuard)
  @Get('/login/kick')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async loginViaKick(@Query() query: OAuthApplyTokenPublicQuery) {
    void query;
  }

  @ApiOperation({
    summary: 'User redirect page after successful authorization via Kick.',
    description: 'Service endpoint that does not require interaction with the frontend developers',
    externalDocs: { url: 'https://docs.kick.com/getting-started/generating-tokens-oauth2-flow' },
  })
  @ApiExcludeEndpoint()
  @UseGuards(KickStrategyGuard)
  @Get('/login/kick/callback')
  public async loginViaKickCallback() {}

  @ApiOperation({
    summary: 'Log in to the system via Steam',
    description: 'Just redirect the user to this page from the client site',
  })
  @Get('/login/steam')
  @UseGuards(SteamAuthGuard)
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async loginViaSteam(@Query() query: OAuthApplyTokenPublicQuery) {
    void query;
  }

  @ApiOperation({
    summary: 'User redirect page after successful authorization via Steam.',
    description: 'Service endpoint that does not require interaction with the frontend developers',
  })
  @ApiExcludeEndpoint()
  @Get('/login/steam/callback')
  @UseGuards(SteamAuthGuard)
  public async loginViaSteamCallback() {}

  @ApiOperation({
    summary: 'Log in to the system via Twitch',
    description: 'Just redirect the user to this page from the client site',
    externalDocs: { url: 'https://dev.twitch.tv/docs/authentication' },
  })
  @UseGuards(TwitchStrategyGuard)
  @Get('/login/twitch')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async loginViaTwitch(@Query() query: OAuthApplyTokenPublicQuery) {
    void query;
  }

  @ApiOperation({
    summary: 'User redirect page after successful authorization via Twitch.',
    description: 'Service endpoint that does not require interaction with the frontend developers',
    externalDocs: { url: 'https://dev.twitch.tv/docs/authentication' },
  })
  @ApiExcludeEndpoint()
  @UseGuards(TwitchStrategyGuard)
  @Get('/login/twitch/callback')
  public async loginViaTwitchCallback() {}

  @ApiOperation({
    summary: 'Log in to the system via Google',
    description: 'Just redirect the user to this page from the client site',
    externalDocs: { url: 'https://developers.google.com/identity/protocols/oauth2' },
  })
  @UseGuards(GoogleStrategyGuard)
  @Get('/login/google')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async loginViaGoogle(@Query() query: OAuthApplyTokenPublicQuery) {
    void query;
  }

  @ApiOperation({
    summary: 'User redirect page after successful authorization via Google.',
    description: 'Service endpoint that does not require interaction with the frontend developers',
    externalDocs: { url: 'https://developers.google.com/identity/protocols/oauth2' },
  })
  @ApiExcludeEndpoint()
  @UseGuards(GoogleStrategyGuard)
  @Get('/login/google/callback')
  public async loginViaGoogleCallback() {}

  @ApiOperation({ summary: 'Check existing username or email in the system' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @TransformResponse(CheckExistsUserCommonResponse)
  @Post('/exists')
  @Throttle({ default: { limit: 30, ttl: minutes(1) } })
  public async checkUserExists(@Body() body: CheckExistsUserPublicBody): Promise<CheckExistsUserCommonResponse> {
    return await this.authService.checkUserExists(body);
  }

  @ApiOperation({ summary: 'Send reset password link to email' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @Post('/reset-password/send')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async resetPasswordSend(@Body() body: ResetPasswordSendPublicBody) {
    await this.authService.resetPasswordSend(body).catch(() => {});
  }

  @ApiOperation({ summary: 'Confirm passport resetting using link from email' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @Post('/reset-password/confirm')
  public async resetPasswordConfirm(@Body() body: ResetPasswordConfirmPublicBody) {
    await this.authService.resetPasswordConfirm(body);
  }
}
