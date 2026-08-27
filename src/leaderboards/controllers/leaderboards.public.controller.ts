import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { LeaderboardRecordCommonParams } from '../dto/requests/params/leaderboard-record.common.params';
import { LeaderboardCommonParams } from '../dto/requests/params/leaderboard.common.params';
import { FindLeaderboardsPlatformsPublicQuery } from '../dto/requests/query/find-leaderboards-platforms.public.query';
import { FindLeaderboardsPrizesPublicQuery } from '../dto/requests/query/find-leaderboards-prizes.public.query';
import { FindLeaderboardsRecordsPublicQuery } from '../dto/requests/query/find-leaderboards-records.public.query';
import { FindLeaderboardsTopsPublicQuery } from '../dto/requests/query/find-leaderboards-tops.public.query';
import { FindLeaderboardsPublicQuery } from '../dto/requests/query/find-leaderboards.public.query';
import { LeaderboardPrizePublicResponse } from '../dto/responses/leaderboard-prize.public.response';
import { LeaderboardProviderUserResponse } from '../dto/responses/leaderboard-provider.public.response';
import { LeaderboardRecordPublicResponse } from '../dto/responses/leaderboard-record.public.response';
import { LeaderboardTopPlayerPublicResponse } from '../dto/responses/leaderboard-top-player.public.response';
import { LeaderboardPublicResponse } from '../dto/responses/leaderboard.public.response';
import { LeaderboardsPublicService } from '../services/leaderboards.public.service';
import { LeaderboardDashboardResponse } from '../dto/responses/leaderboard-dashboard.response';

@SkipAuth()
@ApiTags('Leaderboards [AS PUBLIC]')
@Controller('/public/leaderboards')
export class LeaderboardsPublicController {
  constructor(private readonly leaderboardsPublicService: LeaderboardsPublicService) {}

  @Get('/dashboard')
  @ApiOperation({ summary: 'Get leaderboards dashboard statistics' })
  @TransformResponse(LeaderboardDashboardResponse)
  public async getLeaderboardsDashboard(): Promise<LeaderboardDashboardResponse> {
    return await this.leaderboardsPublicService.getLeaderboardsDashboard();
  }

  @Get('/all')
  @ApiOperation({ summary: 'Get all leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardPublicResponse))
  public async findLeaderboards(
    @Query() query: FindLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardPublicResponse>> {
    return await this.leaderboardsPublicService.findLeaderboards(query);
  }

  @ApiOperation({ summary: 'Find all leaderboards creator platforms' })
  @TransformResponse(LeaderboardProviderUserResponse)
  @Get('/platforms')
  public async getLeaderboardsPlatforms(
    @Query() query: FindLeaderboardsPlatformsPublicQuery,
  ): Promise<LeaderboardProviderUserResponse[]> {
    return this.leaderboardsPublicService.getLeaderboardsPlatforms(query);
  }

  @Get('/top')
  @ApiOperation({ summary: 'Get top players across all leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardTopPlayerPublicResponse))
  public async findLeaderboardsTopPlayers(
    @Query() query: FindLeaderboardsTopsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardTopPlayerPublicResponse>> {
    return this.leaderboardsPublicService.findProviderTopPlayers(query);
  }

  @Get('/one/:leaderboardId')
  @ApiOperation({ summary: 'Get one leaderboard by ID' })
  @TransformResponse(LeaderboardPublicResponse)
  public async findLeaderboardById(@Param() params: LeaderboardCommonParams): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsPublicService.findLeaderboardById(params.leaderboardId);
  }

  @Get('/:leaderboardId/prizes/all')
  @ApiOperation({ summary: 'Get all leaderboard prizes' })
  @TransformResponse(LeaderboardPrizePublicResponse, true)
  public async findLeaderboardPrizes(
    @Param() params: LeaderboardCommonParams,
    @Query() query: FindLeaderboardsPrizesPublicQuery,
  ): Promise<LeaderboardPrizePublicResponse[]> {
    return await this.leaderboardsPublicService.findLeaderboardPrizes(params.leaderboardId, query);
  }

  @Get('/:leaderboardId/records/all')
  @ApiOperation({ summary: 'Get all leaderboard records' })
  @TransformResponse(PaginatedResponse(LeaderboardRecordPublicResponse))
  public async findLeaderboardRecords(
    @Param() params: LeaderboardCommonParams,
    @Query() query: FindLeaderboardsRecordsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordPublicResponse>> {
    return await this.leaderboardsPublicService.findLeaderboardRecords(params.leaderboardId, query);
  }

  @Get('/:leaderboardId/records/one/:leaderboardOrder')
  @ApiOperation({ summary: 'Get one leaderboard record by order number' })
  @TransformResponse(LeaderboardRecordPublicResponse)
  public async findLeaderboardRecordByOrder(
    @Param() params: LeaderboardRecordCommonParams,
  ): Promise<LeaderboardRecordPublicResponse> {
    return await this.leaderboardsPublicService.findLeaderboardRecordByOrder(
      params.leaderboardId,
      params.leaderboardOrder,
    );
  }
}
