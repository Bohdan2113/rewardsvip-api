import { Body, Controller, Delete, Get, Header, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { Staff } from '../../../libs/common/src/shared/decorators/staff.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { PaginatedQuery } from '../../../libs/common/src/shared/dto/requests/query/paginated.query';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CsvStringifyOptions } from '../../../libs/common/src/shared/options/csv-stringify.options';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreatorsUserService } from '../../creators/services/creators.user.service';
import { SubscriptionStatisticCreatorResponse } from '../../subscriptions/dto/responses/subscription-statistic.creator.response';
import { WalletUserResponse } from '../../wallets/dto/response/wallet.user.response';
import { ChangeBalanceCreatorBody } from '../dto/requests/body/change-balance.creator.body';
import { CreateUserNoteCreatorBody } from '../dto/requests/body/create-user-note.creator.body';
import { UpdateUserNoteCreatorBody } from '../dto/requests/body/update-user-note.creator.body';
import { UserNoteCommonParams } from '../dto/requests/params/user-note.common.params';
import { UserCommonParams } from '../dto/requests/params/user.common.params';
import { FindUsersNotesCreatorQuery } from '../dto/requests/query/find-users-notes.creator.query';
import { FindUsersCreatorQuery } from '../dto/requests/query/find-users.creator.query';
import { UserNoteCreatorResponse } from '../dto/responses/user-note.creator.response';
import { UserCreatorResponse } from '../dto/responses/user.creator.response';
import { UsersCreatorService } from '../services/users.creator.service';

@ApiTags('Users [AS CREATOR]')
@Controller('/creator/users')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.USERS_MANAGEMENT])
export class UsersCreatorController {
  constructor(
    private readonly usersCreatorService: UsersCreatorService,
    private readonly creatorsUserService: CreatorsUserService,
  ) {}

  @ApiOperation({ summary: 'Find all users' })
  @TransformResponse(PaginatedResponse(UserCreatorResponse))
  @Get('/all')
  public async findAllUsers(
    @User() user: Express.User,
    @Query() query: FindUsersCreatorQuery,
  ): Promise<PaginatedResponseShape<UserCreatorResponse>> {
    return await this.usersCreatorService.findAllUsers(user.id, query);
  }

  @ApiOperation({ summary: 'Find all users and export as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/all/export/csv')
  public async exportAllUsersAsCsv(@User() user: Express.User, @Query() query: FindUsersCreatorQuery): Promise<string> {
    const response = await this.usersCreatorService.findAllUsers(
      user.id,
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      id: record.id,
      username: record.username,
      created_at: record.createdAt,
      last_login_at: record.lastLoginAt,
      balance: record.wallets.map((wallet) => wallet.balance).join(';'),
      providers: record.oauthTokens.map((token) => token.provider).join(';'),
      casinos: record.subscriptions.flatMap((sub) => sub.referrals!.map((ref) => ref.provider.name)).join(';'),
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @ApiOperation({ summary: 'Find user by ID' })
  @TransformResponse(UserCreatorResponse)
  @Get('/one/:userId')
  public async findOneUser(
    @User() user: Express.User,
    @Param() params: UserCommonParams,
  ): Promise<UserCreatorResponse> {
    return await this.usersCreatorService.findOneUser(user.id, params.userId);
  }

  @ApiOperation({ summary: 'Find user statistic' })
  @TransformResponse(SubscriptionStatisticCreatorResponse)
  @Get('/one/:userId/statistic')
  public async findUserStatistics(
    @User() user: Express.User,
    @Param() params: UserCommonParams,
  ): Promise<SubscriptionStatisticCreatorResponse> {
    return await this.usersCreatorService.findUserStatistic(user.id, params.userId);
  }

  @ApiOperation({ summary: 'Unsubscribe user from creator' })
  @Post('/one/:userId/unsubscribe')
  public async unsubscribeUser(@User() user: Express.User, @Param() params: UserCommonParams): Promise<void> {
    await this.creatorsUserService.unsubscribeCreator(params.userId, user.id);
  }

  @ApiOperation({ summary: 'Change user balance' })
  @TransformResponse(WalletUserResponse)
  @Patch('/one/:userId/balance')
  public async changeUserBalance(
    @User() user: Express.User,
    @Param() params: UserCommonParams,
    @Body() body: ChangeBalanceCreatorBody,
  ): Promise<WalletUserResponse> {
    return await this.usersCreatorService.changeUserBalance(user.id, params.userId, body);
  }

  @ApiOperation({ summary: 'Find all user notes' })
  @TransformResponse(PaginatedResponse(UserNoteCreatorResponse))
  @Get('/one/:userId/notes/all')
  public async findUserNotes(
    @User() user: Express.User,
    @Param() params: UserCommonParams,
    @Query() query: FindUsersNotesCreatorQuery,
  ): Promise<PaginatedResponseShape<UserNoteCreatorResponse>> {
    return await this.usersCreatorService.findUserNotes(user.id, params.userId, query);
  }

  @ApiOperation({ summary: 'Find one user note by ID' })
  @TransformResponse(UserNoteCreatorResponse)
  @Get('/one/:userId/notes/one/:noteId')
  public async findUserNote(
    @User() user: Express.User,
    @Param() params: UserNoteCommonParams,
  ): Promise<UserNoteCreatorResponse> {
    return await this.usersCreatorService.findUserNote(user.id, params.noteId);
  }

  @ApiOperation({ summary: 'Create one user note' })
  @TransformResponse(UserNoteCreatorResponse)
  @Post('/one/:userId/notes/one')
  public async createUserNote(
    @User() user: Express.User,
    @Staff() staff: Express.Staff | undefined,
    @Param() params: UserCommonParams,
    @Body() body: CreateUserNoteCreatorBody,
  ): Promise<UserNoteCreatorResponse> {
    return await this.usersCreatorService.createUserNote(user.id, staff?.id, params.userId, body);
  }

  @ApiOperation({ summary: 'Update one user note by ID' })
  @TransformResponse(UserNoteCreatorResponse)
  @Patch('/one/:userId/notes/one/:noteId')
  public async updateUserNote(
    @User() user: Express.User,
    @Param() params: UserNoteCommonParams,
    @Body() body: UpdateUserNoteCreatorBody,
  ): Promise<UserNoteCreatorResponse> {
    return await this.usersCreatorService.updateUserNote(user.id, params.noteId, body);
  }

  @ApiOperation({ summary: 'Delete one user note by ID' })
  @TransformResponse(UserNoteCreatorResponse)
  @Delete('/one/:userId/notes/one/:noteId')
  public async deleteUserNote(
    @User() user: Express.User,
    @Param() params: UserNoteCommonParams,
  ): Promise<UserNoteCreatorResponse> {
    return await this.usersCreatorService.deleteUserNote(user.id, params.noteId);
  }
}
