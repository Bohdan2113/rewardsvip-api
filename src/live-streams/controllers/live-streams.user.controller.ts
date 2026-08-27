import { UserRole } from '@app/common/prisma/.generated/client';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';
import { FindLiveStreamsPublicQuery } from 'src/live-streams/dto/requests/query/find-live-streams.public.query';
import { LiveStreamMetadataUserResponse } from 'src/live-streams/dto/responses/live-stream-watch.user.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { LiveStreamsUserService } from 'src/live-streams/services/common/live-streams.user.service';

@ApiTags('Live Streams [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/live-streams')
export class LiveStreamsUserController {
  constructor(private readonly liveStreamsUserService: LiveStreamsUserService) {}

  @ApiOperation({ summary: 'Find live streams' })
  @TransformResponse(PaginatedResponse(LiveStreamPublicResponse))
  @Get('/all')
  public async findManyLiveStreams(
    @User() user: Express.User,
    @Query() query: FindLiveStreamsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamPublicResponse>> {
    return await this.liveStreamsUserService.findAllLiveStreams(user.id, query);
  }

  @ApiOperation({ summary: 'Find one live stream by ID' })
  @TransformResponse(LiveStreamPublicResponse)
  @Get('/one/by-id/:liveStreamId')
  public async findOneLiveStreamById(
    @User() user: Express.User,
    @Param() params: LiveStreamCommonParams,
  ): Promise<LiveStreamPublicResponse> {
    return await this.liveStreamsUserService.findOneLiveStreamById(user.id, params.liveStreamId);
  }

  @ApiOperation({ summary: 'Find one live stream metadata' })
  @TransformResponse(LiveStreamMetadataUserResponse)
  @Get('/one/by-id/:liveStreamId/metadata')
  public async findLiveStreamsMetadata(
    @User() user: Express.User,
    @Param() params: LiveStreamCommonParams,
  ): Promise<LiveStreamMetadataUserResponse> {
    return await this.liveStreamsUserService.findLiveStreamsMetadata(user.id, params.liveStreamId);
  }
}
