import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { LeaderboardCommonParams } from '../dto/requests/params/leaderboard.common.params';
import { LeaderboardMetadataUserResponse } from '../dto/responses/leaderboard-metadata.user.response';
import { LeaderboardsUserService } from '../services/leaderboards.user.service';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { LeaderboardActiveProgressUserResponse } from '../dto/responses/leaderboard-active-progress.user.response';

@ApiTags('Leaderboards [AS USER]')
@Controller('/user/leaderboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class LeaderboardsUserController {
  constructor(private readonly leaderboardsUserService: LeaderboardsUserService) {}

  @Get('/active/mine')
  @ApiOperation({ summary: 'Get my active streamer leaderboards with progress to the next place' })
  @TransformResponse(PaginatedResponse(LeaderboardActiveProgressUserResponse))
  public async findActiveLeaderboardsProgress(
    @User() user: Express.User,
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<LeaderboardActiveProgressUserResponse>> {
    return await this.leaderboardsUserService.findActiveLeaderboardsProgress(user.id, query);
  }

  @Get('/:leaderboardId/metadata')
  @ApiOperation({ summary: 'Get leaderboard metadata' })
  @TransformResponse(LeaderboardMetadataUserResponse)
  public async findLeaderboardMetadata(
    @Param() params: LeaderboardCommonParams,
    @User() user: Express.User,
  ): Promise<LeaderboardMetadataUserResponse> {
    return await this.leaderboardsUserService.findLeaderboardMetadata(user.id, params.leaderboardId);
  }
}
