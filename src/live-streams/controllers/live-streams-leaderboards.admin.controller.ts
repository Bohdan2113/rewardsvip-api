import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { ExcludeLiveStreamLeaderboardUserCreatorBody } from 'src/live-streams/dto/requests/body/exclude-live-stream-leaderboards-user.creator.body';
import { UpdateLiveStreamLeaderboardRecordCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-leaderboard-record.creator.body';
import { UpdateLiveStreamLeaderboardCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-leaderboard.creator.body';
import { LiveStreamLeaderboardRecordCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard-record.common.params';
import { LiveStreamLeaderboardCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard.common.params';
import { FindLiveStreamsLeaderboardsExcludesCreatorQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-excludes.creator.query';
import { FindLiveStreamLeaderboardsRecordsCreatorQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.creator.query';
import { FindLiveStreamsLeaderboardsAdminQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards.admin.query';
import { LiveStreamLeaderboardExcludeAdminResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-exclude.admin.response';
import { LiveStreamLeaderboardRecordAdminResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.admin.response';
import { LiveStreamsLeaderboardsAdminService } from 'src/live-streams/services/common/live-streams-leaderboards.admin.service';
import { CreateLiveStreamLeaderboardAdminBody } from '../dto/requests/body/create-live-stream-leaderboard.admin.body';
import { LiveStreamLeaderboardPublicResponse } from '../dto/responses/live-stream-leaderboard.public.response';

@ApiTags('Live Streams Leaderboards [AS ADMIN]')
@Controller('/admin/live-streams/leaderboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.LEADERBOARDS_MANAGEMENT])
export class LiveStreamsLeaderboardsAdminController {
  constructor(private readonly liveStreamsLeaderboardsAdminService: LiveStreamsLeaderboardsAdminService) {}

  @Get('/all')
  @ApiOperation({ summary: 'Get all live streams leaderboards' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardPublicResponse))
  public async findLiveStreamLeaderboards(
    @Query() query: FindLiveStreamsLeaderboardsAdminQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardPublicResponse>> {
    return await this.liveStreamsLeaderboardsAdminService.findLiveStreamLeaderboards(query);
  }

  @Post('/one')
  @ApiOperation({ summary: 'Create live streams leaderboard' })
  @TransformResponse(LiveStreamLeaderboardPublicResponse)
  public async createLiveStreamLeaderboard(
    @Body() body: CreateLiveStreamLeaderboardAdminBody,
  ): Promise<LiveStreamLeaderboardPublicResponse> {
    return await this.liveStreamsLeaderboardsAdminService.createLiveStreamLeaderboard(body);
  }

  @Get('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Get one live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardPublicResponse)
  public async findLiveStreamsLeaderboardById(
    @Param() params: LiveStreamLeaderboardCommonParams,
  ): Promise<LiveStreamLeaderboardPublicResponse> {
    return await this.liveStreamsLeaderboardsAdminService.findLiveStreamsLeaderboardById(params.leaderboardId);
  }

  @Patch('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Update live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardPublicResponse)
  public async updateLiveStreamLeaderboard(
    @Param() params: LiveStreamLeaderboardCommonParams,
    @Body() body: UpdateLiveStreamLeaderboardCreatorBody,
  ): Promise<LiveStreamLeaderboardPublicResponse> {
    return await this.liveStreamsLeaderboardsAdminService.updateLiveStreamLeaderboard(params.leaderboardId, body);
  }

  @Delete('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Delete live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardPublicResponse)
  public async deleteLiveStreamLeaderboard(
    @Param() params: LiveStreamLeaderboardCommonParams,
  ): Promise<LiveStreamLeaderboardPublicResponse> {
    return await this.liveStreamsLeaderboardsAdminService.deleteLiveStreamLeaderboard(params.leaderboardId);
  }

  @Get('/records/all')
  @ApiOperation({ summary: 'Get all live streams leaderboard records' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardRecordAdminResponse))
  public async findLeaderboardRecords(
    @Query() query: FindLiveStreamLeaderboardsRecordsCreatorQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardRecordAdminResponse>> {
    return await this.liveStreamsLeaderboardsAdminService.findLiveStreamLeaderboardRecords(query);
  }

  @Get('/one/by-id/:leaderboardId/records/one/by-id/:leaderboardOrder')
  @ApiOperation({ summary: 'Get one live streams leaderboard record by order' })
  @TransformResponse(LiveStreamLeaderboardRecordAdminResponse)
  public async findLiveStreamLeaderboardRecordByOrder(
    @Param() params: LiveStreamLeaderboardRecordCommonParams,
  ): Promise<LiveStreamLeaderboardRecordAdminResponse> {
    return await this.liveStreamsLeaderboardsAdminService.findLiveStreamLeaderboardRecordByOrder(params);
  }

  @Patch('/one/by-id/:leaderboardId/records/one/by-id/:leaderboardOrder')
  @ApiOperation({ summary: 'Update one live streams leaderboard record by order' })
  @TransformResponse(LiveStreamLeaderboardRecordAdminResponse)
  public async updateLiveStreamLeaderboardRecordByOrder(
    @Param() params: LiveStreamLeaderboardRecordCommonParams,
    @Body() body: UpdateLiveStreamLeaderboardRecordCreatorBody,
  ): Promise<LiveStreamLeaderboardRecordAdminResponse> {
    return await this.liveStreamsLeaderboardsAdminService.updateLiveStreamLeaderboardRecordByOrder(params, body);
  }

  @Get('/excludes/all')
  @ApiOperation({ summary: 'Get excluded players across leaderboards' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardExcludeAdminResponse))
  public async findExcludesUsers(
    @Query() query: FindLiveStreamsLeaderboardsExcludesCreatorQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardExcludeAdminResponse>> {
    return this.liveStreamsLeaderboardsAdminService.findExcludesUsers(query);
  }

  @Post('/excludes/exclude')
  @ApiOperation({ summary: 'Exclude user across leaderboards' })
  @TransformResponse(LiveStreamLeaderboardExcludeAdminResponse)
  public async excludeUser(
    @Body() body: ExcludeLiveStreamLeaderboardUserCreatorBody,
  ): Promise<LiveStreamLeaderboardExcludeAdminResponse> {
    return this.liveStreamsLeaderboardsAdminService.excludeUser(body);
  }

  @Post('/excludes/unexclude')
  @ApiOperation({ summary: 'Unxclude user across leaderboards' })
  @TransformResponse(LiveStreamLeaderboardExcludeAdminResponse)
  public async unexcludeUser(
    @Body() body: ExcludeLiveStreamLeaderboardUserCreatorBody,
  ): Promise<LiveStreamLeaderboardExcludeAdminResponse> {
    return this.liveStreamsLeaderboardsAdminService.unexcludeUser(body);
  }
}
