import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindLeaderboardsRecordsAdminQuery } from 'src/leaderboards/dto/requests/query/find-leaderboards-records.admin.query';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateLeaderboardAdminBody } from '../dto/requests/body/create-leaderboard.admin.body';
import { ExcludeLeaderboardUserAdminBody } from '../dto/requests/body/exclude-leaderboards-user.admin.body';
import { UpdateLeaderboardRecordCreatorBody } from '../dto/requests/body/update-leaderboard-record.creator.body';
import { UpdateLeaderboardCreatorBody } from '../dto/requests/body/update-leaderboard.creator.body';
import { LeaderboardRecordCommonParams } from '../dto/requests/params/leaderboard-record.common.params';
import { LeaderboardCommonParams } from '../dto/requests/params/leaderboard.common.params';
import { FindLeaderboardsExcludesAdminQuery } from '../dto/requests/query/find-leaderboards-excludes.admin.query';
import { FindLeaderboardsTopsAdminQuery } from '../dto/requests/query/find-leaderboards-tops.admin.query';
import { FindLeaderboardsAdminQuery } from '../dto/requests/query/find-leaderboards.admin.query';
import { LeaderboardExcludeCreatorResponse } from '../dto/responses/leaderboard-exclude.creator.response';
import { LeaderboardRecordCreatorResponse } from '../dto/responses/leaderboard-record.creator.response';
import { LeaderboardTopPlayerPublicResponse } from '../dto/responses/leaderboard-top-player.public.response';
import { LeaderboardPublicResponse } from '../dto/responses/leaderboard.public.response';
import { LeaderboardsAdminService } from '../services/leaderboards.admin.service';

@ApiTags('Leaderboards [AS ADMIN]')
@Controller('/admin/leaderboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.LEADERBOARDS_MANAGEMENT])
export class LeaderboardsAdminController {
  constructor(private readonly leaderboardsAdminService: LeaderboardsAdminService) {}

  @Get('/all')
  @ApiOperation({ summary: 'Get all leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardPublicResponse))
  public async findLeaderboards(
    @Query() query: FindLeaderboardsAdminQuery,
  ): Promise<PaginatedResponseShape<LeaderboardPublicResponse>> {
    return await this.leaderboardsAdminService.findLeaderboards(query);
  }

  @Post('/one')
  @ApiOperation({ summary: 'Create leaderboard' })
  @TransformResponse(LeaderboardPublicResponse)
  public async createLeaderboard(@Body() body: CreateLeaderboardAdminBody): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsAdminService.createLeaderboard(body);
  }

  @Patch('/:leaderboardId')
  @ApiOperation({ summary: 'Update leaderboard by ID' })
  @TransformResponse(LeaderboardPublicResponse)
  public async updateLeaderboard(
    @Param() params: LeaderboardCommonParams,
    @Body() body: UpdateLeaderboardCreatorBody,
  ): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsAdminService.updateLeaderboard(params.leaderboardId, body);
  }

  @Delete('/:leaderboardId')
  @ApiOperation({ summary: 'Delete leaderboard by ID' })
  @TransformResponse(LeaderboardPublicResponse)
  public async deleteLeaderboard(@Param() params: LeaderboardCommonParams): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsAdminService.deleteLeaderboard(params.leaderboardId);
  }

  @Get('/:leaderboardId/records/all')
  @ApiOperation({ summary: 'Get all leaderboard records (admin view)', deprecated: true })
  @TransformResponse(PaginatedResponse(LeaderboardRecordCreatorResponse))
  public async findOneLeaderboardRecords(
    @Param() params: LeaderboardCommonParams,
    @Query() query: FindLeaderboardsRecordsAdminQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordCreatorResponse>> {
    return await this.leaderboardsAdminService.findLeaderboardRecords(
      Object.assign<typeof query, Pick<typeof query, 'leaderboardIds'>>(query, {
        leaderboardIds: [params.leaderboardId],
      }),
    );
  }

  @Get('/records/all')
  @ApiOperation({ summary: 'Get all leaderboard records (admin view)' })
  @TransformResponse(PaginatedResponse(LeaderboardRecordCreatorResponse))
  public async findLeaderboardRecords(
    @Query() query: FindLeaderboardsRecordsAdminQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordCreatorResponse>> {
    return await this.leaderboardsAdminService.findLeaderboardRecords(query);
  }

  @Get('/:leaderboardId/records/one/:leaderboardOrder')
  @ApiOperation({ summary: 'Get one leaderboard record by order (admin view)' })
  @TransformResponse(LeaderboardRecordCreatorResponse)
  public async findLeaderboardRecordByOrder(
    @Param() params: LeaderboardRecordCommonParams,
  ): Promise<LeaderboardRecordCreatorResponse> {
    return await this.leaderboardsAdminService.findLeaderboardRecordByOrder(params);
  }

  @Patch('/:leaderboardId/records/one/:leaderboardOrder')
  @ApiOperation({ summary: 'Update one leaderboard record by order (creator view)' })
  @TransformResponse(LeaderboardRecordCreatorResponse)
  public async updateLeaderboardRecordByOrder(
    @Param() params: LeaderboardRecordCommonParams,
    @Body() body: UpdateLeaderboardRecordCreatorBody,
  ): Promise<LeaderboardRecordCreatorResponse> {
    return await this.leaderboardsAdminService.updateLeaderboardRecordByOrder(params, body);
  }

  @Get('/top')
  @ApiOperation({ summary: 'Get top players across all leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardTopPlayerPublicResponse))
  public async findProviderTopPlayers(
    @Query() query: FindLeaderboardsTopsAdminQuery,
  ): Promise<PaginatedResponseShape<LeaderboardTopPlayerPublicResponse>> {
    return this.leaderboardsAdminService.findProviderTopPlayers(query);
  }

  @Get('/excludes')
  @ApiOperation({ summary: 'Get excluded players across leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardExcludeCreatorResponse))
  public async findExcludesUsers(
    @Query() query: FindLeaderboardsExcludesAdminQuery,
  ): Promise<PaginatedResponseShape<LeaderboardExcludeCreatorResponse>> {
    return this.leaderboardsAdminService.findExcludesUsers(query);
  }

  @Post('/excludes/exclude')
  @ApiOperation({ summary: 'Exclude user across leaderboards' })
  @TransformResponse(LeaderboardExcludeCreatorResponse)
  public async excludeUser(@Body() body: ExcludeLeaderboardUserAdminBody): Promise<LeaderboardExcludeCreatorResponse> {
    return this.leaderboardsAdminService.excludeUser(body);
  }

  @Post('/excludes/unexclude')
  @ApiOperation({ summary: 'Unxclude user across leaderboards' })
  @TransformResponse(LeaderboardExcludeCreatorResponse)
  public async unexcludeUser(
    @Body() body: ExcludeLeaderboardUserAdminBody,
  ): Promise<LeaderboardExcludeCreatorResponse> {
    return this.leaderboardsAdminService.unexcludeUser(body);
  }
}
