import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateLiveStreamLeaderboardCreatorBody } from 'src/live-streams/dto/requests/body/create-live-stream-leaderboard.creator.body';
import { ExcludeLiveStreamLeaderboardUserCreatorBody } from 'src/live-streams/dto/requests/body/exclude-live-stream-leaderboards-user.creator.body';
import { UpdateLiveStreamLeaderboardRecordCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-leaderboard-record.creator.body';
import { UpdateLiveStreamLeaderboardCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-leaderboard.creator.body';
import { LiveStreamLeaderboardRecordCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard-record.common.params';
import { LiveStreamLeaderboardCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard.common.params';
import { FindLiveStreamsLeaderboardsExcludesCreatorQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-excludes.creator.query';
import { FindLiveStreamLeaderboardsRecordsCreatorQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.creator.query';
import { LiveStreamLeaderboardExcludeCreatorResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-exclude.creator.response';
import { LiveStreamLeaderboardRecordAdminResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.admin.response';
import { LiveStreamLeaderboardCreatorResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.creator.response';
import { LiveStreamsLeaderboardsCreatorService } from 'src/live-streams/services/common/live-streams-leaderboards.creator.service';
import { FindLiveStreamsLeaderboardsPublicQuery } from '../dto/requests/query/find-live-streams-leaderboards.public.query';

@ApiTags('Live Streams Leaderboards [AS CREATOR]')
@Controller('/creator/live-streams/leaderboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.LEADERBOARDS_MANAGEMENT])
export class LiveStreamsLeaderboardsCreatorController {
  constructor(private readonly liveStreamsLeaderboardsCreatorService: LiveStreamsLeaderboardsCreatorService) {}

  @Get('/all')
  @ApiOperation({ summary: 'Get all live streams leaderboards' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardCreatorResponse))
  public async findLiveStreamLeaderboards(
    @User() user: Express.User,
    @Query() query: FindLiveStreamsLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardCreatorResponse>> {
    return await this.liveStreamsLeaderboardsCreatorService.findLiveStreamLeaderboards(user.id, query);
  }

  @Post('/one')
  @ApiOperation({ summary: 'Create live streams leaderboard' })
  @TransformResponse(LiveStreamLeaderboardCreatorResponse)
  public async createLiveStreamLeaderboard(
    @User() user: Express.User,
    @Body() body: CreateLiveStreamLeaderboardCreatorBody,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    return await this.liveStreamsLeaderboardsCreatorService.createLiveStreamLeaderboard(user.id, body);
  }

  @Get('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Get one live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardCreatorResponse)
  public async findLiveStreamsLeaderboardById(
    @User() user: Express.User,
    @Param() params: LiveStreamLeaderboardCommonParams,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    return await this.liveStreamsLeaderboardsCreatorService.findLiveStreamsLeaderboardById(
      user.id,
      params.leaderboardId,
    );
  }

  @Patch('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Update live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardCreatorResponse)
  public async updateLiveStreamLeaderboard(
    @User() user: Express.User,
    @Param() params: LiveStreamLeaderboardCommonParams,
    @Body() body: UpdateLiveStreamLeaderboardCreatorBody,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    return await this.liveStreamsLeaderboardsCreatorService.updateLiveStreamLeaderboard(
      user.id,
      params.leaderboardId,
      body,
    );
  }

  @Delete('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Delete live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardCreatorResponse)
  public async deleteLiveStreamLeaderboard(
    @User() user: Express.User,
    @Param() params: LiveStreamLeaderboardCommonParams,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    return await this.liveStreamsLeaderboardsCreatorService.deleteLiveStreamLeaderboard(user.id, params.leaderboardId);
  }

  @Get('/records/all')
  @ApiOperation({ summary: 'Get all live streams leaderboard records' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardRecordAdminResponse))
  public async findLeaderboardRecords(
    @User() user: Express.User,
    @Query() query: FindLiveStreamLeaderboardsRecordsCreatorQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardRecordAdminResponse>> {
    return await this.liveStreamsLeaderboardsCreatorService.findLiveStreamLeaderboardRecords(user.id, query);
  }

  @Get('/one/by-id/:leaderboardId/records/one/by-id/:leaderboardOrder')
  @ApiOperation({ summary: 'Get one live streams leaderboard record by order' })
  @TransformResponse(LiveStreamLeaderboardRecordAdminResponse)
  public async findLiveStreamLeaderboardRecordByOrder(
    @User() user: Express.User,
    @Param() params: LiveStreamLeaderboardRecordCommonParams,
  ): Promise<LiveStreamLeaderboardRecordAdminResponse> {
    return await this.liveStreamsLeaderboardsCreatorService.findLiveStreamLeaderboardRecordByOrder(user.id, params);
  }

  @Patch('/one/by-id/:leaderboardId/records/one/by-id/:leaderboardOrder')
  @ApiOperation({ summary: 'Update one live streams leaderboard record by order' })
  @TransformResponse(LiveStreamLeaderboardRecordAdminResponse)
  public async updateLiveStreamLeaderboardRecordByOrder(
    @User() user: Express.User,
    @Param() params: LiveStreamLeaderboardRecordCommonParams,
    @Body() body: UpdateLiveStreamLeaderboardRecordCreatorBody,
  ): Promise<LiveStreamLeaderboardRecordAdminResponse> {
    return await this.liveStreamsLeaderboardsCreatorService.updateLiveStreamLeaderboardRecordByOrder(
      user.id,
      params,
      body,
    );
  }

  @Get('/excludes/all')
  @ApiOperation({ summary: 'Get excluded players across leaderboards' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardExcludeCreatorResponse))
  public async findExcludesUsers(
    @User() user: Express.User,
    @Query() query: FindLiveStreamsLeaderboardsExcludesCreatorQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardExcludeCreatorResponse>> {
    return this.liveStreamsLeaderboardsCreatorService.findExcludesUsers(user.id, query);
  }

  @Post('/excludes/exclude')
  @ApiOperation({ summary: 'Exclude user across leaderboards' })
  @TransformResponse(LiveStreamLeaderboardExcludeCreatorResponse)
  public async excludeUser(
    @User() user: Express.User,
    @Body() body: ExcludeLiveStreamLeaderboardUserCreatorBody,
  ): Promise<LiveStreamLeaderboardExcludeCreatorResponse> {
    return this.liveStreamsLeaderboardsCreatorService.excludeUser(user.id, body);
  }

  @Post('/excludes/unexclude')
  @ApiOperation({ summary: 'Unxclude user across leaderboards' })
  @TransformResponse(LiveStreamLeaderboardExcludeCreatorResponse)
  public async unexcludeUser(
    @User() user: Express.User,
    @Body() body: ExcludeLiveStreamLeaderboardUserCreatorBody,
  ): Promise<LiveStreamLeaderboardExcludeCreatorResponse> {
    return this.liveStreamsLeaderboardsCreatorService.unexcludeUser(user.id, body);
  }
}
