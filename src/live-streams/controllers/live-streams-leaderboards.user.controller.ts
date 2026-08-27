import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { LiveStreamLeaderboardCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard.common.params';
import { LiveStreamLeaderboardActiveProgressUserResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-active-progress.user.response';
import { LiveStreamLeaderboardMetadataUserResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-metadata.user.response';
import { LiveStreamsLeaderboardsUserService } from 'src/live-streams/services/common/live-streams-leaderboards.user.service';

@ApiTags('Live Streams Leaderboards [AS USER]')
@Controller('/user/live-streams/leaderboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class LiveStreamsLeaderboardsUserController {
  constructor(private readonly leaderboardsUserService: LiveStreamsLeaderboardsUserService) {}

  @Get('/active/mine')
  @ApiOperation({ summary: 'Get my active streamer leaderboards with progress to the next place' })
  @TransformResponse(PaginatedResponse(LiveStreamLeaderboardActiveProgressUserResponse))
  public async findActiveLiveStreamLeaderboardsProgress(
    @User() user: Express.User,
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardActiveProgressUserResponse>> {
    return await this.leaderboardsUserService.findActiveLiveStreamLeaderboardsProgress(user.id, query);
  }

  @Get('/one/by-id/:leaderboardId/metadata')
  @ApiOperation({ summary: 'Get leaderboard metadata' })
  @TransformResponse(LiveStreamLeaderboardMetadataUserResponse)
  public async findLeaderboardMetadata(
    @Param() params: LiveStreamLeaderboardCommonParams,
    @User() user: Express.User,
  ): Promise<LiveStreamLeaderboardMetadataUserResponse> {
    return await this.leaderboardsUserService.findLiveStreamLeaderboardMetadata(user.id, params.leaderboardId);
  }
}
