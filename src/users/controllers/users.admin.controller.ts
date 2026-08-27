import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CloseUserSessionsBody } from '../dto/requests/body/close-user-sessions.creator.body';
import { CreateUserNoteCreatorBody } from '../dto/requests/body/create-user-note.creator.body';
import { DisableUserTwoFactorBody } from '../dto/requests/body/disable-user-twofactor.admin.body';
import { PatchUserAdminBody } from '../dto/requests/body/patch-user.admin.body';
import { UpdateUserNoteCreatorBody } from '../dto/requests/body/update-user-note.creator.body';
import { UserNoteCommonParams } from '../dto/requests/params/user-note.common.params';
import { UserCommonParams } from '../dto/requests/params/user.common.params';
import { FindUsersNotesCreatorQuery } from '../dto/requests/query/find-users-notes.creator.query';
import { FindUsersAdminQuery } from '../dto/requests/query/find-users.admin.query';
import { UserNoteAdminResponse } from '../dto/responses/user-note.admin.response';
import { UserStatisticUserResponse } from '../dto/responses/user-statistic.user.response';
import { UserAdminResponse } from '../dto/responses/user.admin.response';
import { UsersAdminService } from '../services/users.admin.service';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';

@ApiTags('Users [AS ADMIN]')
@Controller('/admin/users')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.USERS_MANAGEMENT])
export class UsersAdminController {
  constructor(private readonly usersAdminService: UsersAdminService) {}

  @ApiOperation({ summary: 'Find users' })
  @TransformResponse(PaginatedResponse(UserAdminResponse))
  @Get('/all')
  public async findAllUsers(@Query() query: FindUsersAdminQuery): Promise<PaginatedResponseShape<UserAdminResponse>> {
    return await this.usersAdminService.findAllUsers(query);
  }

  @ApiOperation({ summary: 'Find user by ID' })
  @TransformResponse(UserAdminResponse)
  @Get('/one/:userId')
  public async findOneUser(@Param() params: UserCommonParams): Promise<UserAdminResponse> {
    return await this.usersAdminService.findOneUser(params.userId);
  }

  @ApiOperation({ summary: 'Find user statistic' })
  @TransformResponse(UserStatisticUserResponse)
  @Get('/one/:userId/statistic')
  public async findUserStatistics(@Param() params: UserCommonParams): Promise<UserStatisticUserResponse> {
    return await this.usersAdminService.findUserStatistic(params.userId);
  }

  @ApiOperation({ summary: 'Patch user' })
  @TransformResponse(UserAdminResponse)
  @Patch('/one/:userId')
  public async patchUser(
    @Req() req: Request,
    @Param() params: UserCommonParams,
    @Body() body: PatchUserAdminBody,
  ): Promise<UserAdminResponse> {
    return await this.usersAdminService.patchUser(req.user!, params.userId, body);
  }

  @ApiOperation({ summary: 'Find all user notes' })
  @TransformResponse(PaginatedResponse(UserNoteAdminResponse))
  @Get('/one/:userId/notes/all')
  public async findUserNotes(
    @Param() params: UserCommonParams,
    @Query() query: FindUsersNotesCreatorQuery,
  ): Promise<PaginatedResponseShape<UserNoteAdminResponse>> {
    return await this.usersAdminService.findUserNotes(params.userId, query);
  }

  @ApiOperation({ summary: 'Find one user note by ID' })
  @TransformResponse(UserNoteAdminResponse)
  @Get('/one/:userId/notes/one/:noteId')
  public async findUserNote(@Param() params: UserNoteCommonParams): Promise<UserNoteAdminResponse> {
    return await this.usersAdminService.findUserNote(params.noteId);
  }

  @ApiOperation({ summary: 'Create one user note' })
  @TransformResponse(UserNoteAdminResponse)
  @Post('/one/:userId/notes/one')
  public async createUserNote(
    @Param() params: UserCommonParams,
    @Body() body: CreateUserNoteCreatorBody,
  ): Promise<UserNoteAdminResponse> {
    return await this.usersAdminService.createUserNote(params.userId, body);
  }

  @ApiOperation({ summary: 'Update one user note by ID' })
  @TransformResponse(UserNoteAdminResponse)
  @Patch('/one/:userId/notes/one/:noteId')
  public async updateUserNote(
    @Param() params: UserNoteCommonParams,
    @Body() body: UpdateUserNoteCreatorBody,
  ): Promise<UserNoteAdminResponse> {
    return await this.usersAdminService.updateUserNote(params.noteId, body);
  }

  @ApiOperation({ summary: 'Delete one user note by ID' })
  @TransformResponse(UserNoteAdminResponse)
  @Delete('/one/:userId/notes/one/:noteId')
  public async deleteUserNote(@Param() params: UserNoteCommonParams): Promise<UserNoteAdminResponse> {
    return await this.usersAdminService.deleteUserNote(params.noteId);
  }

  @ApiOperation({ summary: 'Close user sessions' })
  @HttpCode(HttpStatus.OK)
  @Post('/sessions/close')
  public async closeSessions(@Req() req: Request, @Body() body: CloseUserSessionsBody) {
    return await this.usersAdminService.closeUserSessions(req, body);
  }

  @ApiOperation({ summary: 'Disable email 2FA' })
  @HttpCode(HttpStatus.OK)
  @Post('/two-factor/email/disable')
  public async disableEmailTwoFactor(@Body() body: DisableUserTwoFactorBody): Promise<void> {
    return await this.usersAdminService.disableEmailTwoFactor(body);
  }

  @ApiOperation({ summary: 'Disable topt 2FA' })
  @HttpCode(HttpStatus.OK)
  @Post('/two-factor/topt/disable')
  public async disableToptTwoFactor(@Body() body: DisableUserTwoFactorBody): Promise<void> {
    return await this.usersAdminService.disableToptTwoFactor(body);
  }
}
