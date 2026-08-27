import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { LastLoginInterceptor } from 'src/auth/interceptors/last-login.interceptor';
import { ConfigService } from '../../../libs/common/src';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { Domain } from '../../../libs/common/src/shared/decorators/domain.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { SkipAuth } from '../../../libs/common/src/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ChangeEmailRequestUserBody } from '../dto/requests/body/change-email-request.user.body';
import { ChangePasswordUserBody } from '../dto/requests/body/change-password.user.body';
import { CloseUserSessionsBody } from '../dto/requests/body/close-user-sessions.creator.body';
import { PatchProfileUserBody } from '../dto/requests/body/patch-profile.user.body';
import { VerifyEmailConfirmPrivateBody } from '../dto/requests/body/verify-email-confirm.public.body';
import { UserStatisticUserResponse } from '../dto/responses/user-statistic.user.response';
import { UserUserResponse } from '../dto/responses/user.user.response';
import { UsersUserService } from '../services/users.user.service';

@ApiTags('Users [AS USER]')
@Controller('/user/users')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class UsersUserController {
  constructor(
    private readonly config: ConfigService,
    private readonly usersUserService: UsersUserService,
  ) {}

  @ApiOperation({ summary: 'Get my profile' })
  @TransformResponse(UserUserResponse)
  @UseInterceptors(LastLoginInterceptor)
  @Get('/my-profile')
  public async findProfile(@User() user: Express.User): Promise<UserUserResponse> {
    return await this.usersUserService.findProfile(user.id);
  }

  @ApiOperation({
    summary: 'Patch my profile',
    description:
      'Updates profile fields. Email changes are not supported here — use POST /my-profile/email/change/request.',
  })
  @UseInterceptors(FileInterceptor('avatar'))
  @TransformResponse(UserUserResponse)
  @Patch('/my-profile')
  public async patchProfile(
    @User() user: Express.User,
    @Body() body: PatchProfileUserBody,
    @UploadedFile(ImageFilePipe(false)) avatar?: Express.Multer.File,
  ): Promise<UserUserResponse> {
    return await this.usersUserService.patchProfile(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'avatar'>>(body, { avatar: avatar ?? body.avatar }),
    );
  }

  @ApiOperation({ summary: 'Delete my profile' })
  @TransformResponse(UserUserResponse)
  @Delete('/my-profile')
  public async deleteProfile(
    @User() user: Express.User,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<UserUserResponse> {
    const profile = await this.usersUserService.deleteProfile(user.id);
    const options = this.config.getSessionOptions();

    request.logOut(() => request.session.destroy(() => {}));
    response.clearCookie(options.name!).send(profile);

    return profile;
  }

  @ApiOperation({ summary: 'Get my profile statistics' })
  @TransformResponse(UserStatisticUserResponse)
  @Get('/my-profile/statistic')
  public async findProfileStatistics(@User() user: Express.User): Promise<UserStatisticUserResponse> {
    return await this.usersUserService.findProfileStatistics(user.id);
  }

  @ApiOperation({
    summary: 'Request an email change',
    description:
      'Requests switching the profile email to a new address. If the user has no email or an unverified email, the email is switched immediately (emailVerified=false) and a verification link is sent to the new address. If the current email is verified, the email is NOT switched yet: a confirmation link is sent to the OLD email to prove ownership before the change is applied.',
  })
  @TransformResponse(UserUserResponse)
  @Post('/my-profile/email/change/request')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async requestEmailChange(
    @Domain() domain: string,
    @User() user: Express.User,
    @Body() body: ChangeEmailRequestUserBody,
  ): Promise<UserUserResponse> {
    return await this.usersUserService.requestEmailChange(user.id, body.email, domain);
  }

  @ApiOperation({ summary: 'Send verify link to email' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @Post('/my-profile/verify-email/send')
  @Throttle({ default: { limit: 10, ttl: minutes(1) } })
  public async resetPasswordSend(@Domain() domain: string, @User() user: Express.User) {
    await this.usersUserService.verifyEmailSend(user.id, domain);
  }

  @ApiOperation({
    summary: 'Confirm email verification using link from email',
    description:
      'Handles both verification tokens: a verify-email token confirms the current stored email, and a verify-email-change-intent token confirms ownership of the old email, switches the profile to the new email (emailVerified=false), and sends a verification link to the new email.',
  })
  @ApiConsumes('application/json', 'multipart/form-data')
  @SkipAuth()
  @Post('/my-profile/verify-email/confirm')
  public async resetPasswordConfirm(@Body() body: VerifyEmailConfirmPrivateBody) {
    await this.usersUserService.verifyEmailConfirm(body);
  }

  @ApiOperation({ summary: 'Change my password' })
  @TransformResponse(UserUserResponse)
  @Patch('/my-profile/change-password')
  public async changePassword(
    @User() user: Express.User,
    @Body() body: ChangePasswordUserBody,
  ): Promise<UserUserResponse> {
    return await this.usersUserService.changePassword(user.id, body);
  }

  @ApiOperation({ summary: 'Close user sessions' })
  @HttpCode(HttpStatus.OK)
  @Post('/sessions/close')
  public async closeSessions(@User() user: Express.User, @Req() req: Request, @Body() body: CloseUserSessionsBody) {
    return await this.usersUserService.closeUserSessions(user, req, body);
  }
}
