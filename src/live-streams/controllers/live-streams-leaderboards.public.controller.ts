import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { LiveStreamLeaderboardRecordCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard-record.common.params';
import { LiveStreamLeaderboardCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard.common.params';
import { FindLiveStreamsLeaderboardsPrizesPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-prizes.public.query';
import { FindLiveStreamsLeaderboardsRecordsPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.public.query';
import { FindLiveStreamsLeaderboardsPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards.public.query';
import { LiveStreamLeaderboardPrizePublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-prize.public.response';
import { LiveStreamLeaderboardRecordPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.public.response';
import { LiveStreamLeaderboardPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.public.response';
import { LiveStreamsLeaderboardsPublicService } from 'src/live-streams/services/common/live-streams-leaderboards.public.service';
import { LeaderboardDashboardResponse } from 'src/leaderboards/dto/responses/leaderboard-dashboard.response';

@SkipAuth()
@ApiTags('Live Streams Leaderboards [AS PUBLIC]')
@Controller('/public/live-streams/leaderboards')
export class LiveStreamsLeaderboardsPublicController {
  constructor(private readonly liveStreamsLeaderboardsPublicService: LiveStreamsLeaderboardsPublicService) {}

  @Get('/dashboard')
  @ApiOperation({ summary: 'Get live streams leaderboards dashboard statistics' })
  @TransformResponse(LeaderboardDashboardResponse)
  public async getLiveStreamsLeaderboardsDashboard(): Promise<LeaderboardDashboardResponse> {
    return await this.liveStreamsLeaderboardsPublicService.getLiveStreamsLeaderboardsDashboard();
  }

  @Get('/all')
  @ApiOperation({ summary: 'Get all live streams leaderboards' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardPublicResponse))
  public async findAllLiveStreamsLeaderboards(
    @Query() query: FindLiveStreamsLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardPublicResponse>> {
    return await this.liveStreamsLeaderboardsPublicService.findAllLiveStreamsLeaderboards(query);
  }

  @Get('/one/by-id/:leaderboardId')
  @ApiOperation({ summary: 'Get one live streams leaderboard by ID' })
  @TransformResponse(LiveStreamLeaderboardPublicResponse)
  public async findLiveStreamsLeaderboardById(
    @Param() params: LiveStreamLeaderboardCommonParams,
  ): Promise<LiveStreamLeaderboardPublicResponse> {
    return await this.liveStreamsLeaderboardsPublicService.findLiveStreamsLeaderboardById(params.leaderboardId);
  }

  @Get('/one/by-id/:leaderboardId/prizes/all')
  @ApiOperation({ summary: 'Get all leaderboard prizes' })
  @TransformResponse(LiveStreamLeaderboardPrizePublicResponse, true)
  public async findLiveStreamsLeaderboardPrizes(
    @Param() params: LiveStreamLeaderboardCommonParams,
    @Query() query: FindLiveStreamsLeaderboardsPrizesPublicQuery,
  ): Promise<LiveStreamLeaderboardPrizePublicResponse[]> {
    return await this.liveStreamsLeaderboardsPublicService.findLiveStreamsLeaderboardPrizes(
      params.leaderboardId,
      query,
    );
  }

  @Get('/one/by-id/:leaderboardId/records/all')
  @ApiOperation({ summary: 'Get all leaderboard records' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardRecordPublicResponse))
  public async findLiveStreamsLeaderboardRecords(
    @Param() params: LiveStreamLeaderboardCommonParams,
    @Query() query: FindLiveStreamsLeaderboardsRecordsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardRecordPublicResponse>> {
    return await this.liveStreamsLeaderboardsPublicService.findLiveStreamsLeaderboardRecords(
      params.leaderboardId,
      query,
    );
  }

  @Get('/one/by-id/:leaderboardId/records/one/:leaderboardOrder')
  @ApiOperation({ summary: 'Get one leaderboard record by order number' })
  @TransformResponse(LiveStreamLeaderboardRecordPublicResponse)
  public async findLiveStreamsLeaderboardRecordByOrder(
    @Param() params: LiveStreamLeaderboardRecordCommonParams,
  ): Promise<LiveStreamLeaderboardRecordPublicResponse> {
    return await this.liveStreamsLeaderboardsPublicService.findLiveStreamsLeaderboardRecordByOrder(
      params.leaderboardId,
      params.leaderboardOrder,
    );
  }
}
