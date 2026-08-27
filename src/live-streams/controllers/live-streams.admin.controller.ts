import { AdminPermission, UserRole } from '@app/common/prisma/.generated/client';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreatorsByIdCommonParams } from 'src/creators/dto/requests/params/creators-by-id.common.params';
import { BanUserInLiveStreamCreatorBody } from 'src/live-streams/dto/requests/body/ban-user-in-live-stream-chat.creator.body';
import { UpdateLiveStreamMessageCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-message.creator.body';
import { UpdateLiveStreamSettingsCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-settings.creator.body';
import { LiveStreamMessageCommonParams } from 'src/live-streams/dto/requests/params/live-stream-message.common.params';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';
import { LiveStreamBanCreatorResponse } from 'src/live-streams/dto/responses/live-stream-ban.creator.response';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { LiveStreamSettingsPublicResponse } from 'src/live-streams/dto/responses/live-stream-settings.public.response';
import { WebSocketEvent } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';
import { LiveStreamsAdminService } from 'src/live-streams/services/common/live-streams.admin.service';
import { StreamEdgeService } from 'src/live-streams/services/common/stream-edge.service';
import { UpdateLiveStreamSettingsAdminBody } from '../dto/requests/body/update-live-stream-settings.admin.body';

@ApiTags('Live Streams [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.LIVE_STREAMS_MANAGEMENT])
@Controller('/admin/live-streams')
export class LiveStreamsAdminController {
  constructor(
    private readonly liveStreamsAdminService: LiveStreamsAdminService,
    private readonly streamEdgeService: StreamEdgeService,
    private readonly liveStreamsGateway: LiveStreamsGateway,
  ) {}

  @ApiOperation({ summary: 'Ban user in live stream' })
  @TransformResponse(LiveStreamMessagePublicResponse)
  @Post('/one/by-id/:liveStreamId/bans')
  public async banUserInLiveStream(
    @Param() params: LiveStreamCommonParams,
    @Body() body: BanUserInLiveStreamCreatorBody,
  ): Promise<LiveStreamBanCreatorResponse> {
    return await this.liveStreamsAdminService.banUserInLiveStream(params.liveStreamId, body);
  }

  @ApiOperation({ summary: 'Update one live stream message by ID' })
  @TransformResponse(LiveStreamMessagePublicResponse)
  @Patch('/one/by-id/:liveStreamId/messages/one/by-id/:messageId')
  public async updateLiveStreamMessage(
    @Param() params: LiveStreamMessageCommonParams,
    @Body() body: UpdateLiveStreamMessageCreatorBody,
  ): Promise<LiveStreamMessagePublicResponse> {
    return await this.liveStreamsAdminService.updateLiveStreamMessage(params, body);
  }

  @ApiOperation({ summary: 'Get live analytics snapshot' })
  @Get('/analytics')
  public async getLiveAnalytics() {
    return await this.liveStreamsAdminService.getLiveAnalytics();
  }

  @ApiOperation({ summary: 'Find global live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @Get('/settings')
  public async findGlobalLiveStreamSettings(): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsAdminService.findGlobalLiveStreamSettings();
  }

  @ApiOperation({ summary: 'Update global live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'firstBannerImage', maxCount: 1 },
      { name: 'secondBannerImage', maxCount: 1 },
    ]),
  )
  @Patch('/settings')
  public async updateGlobalLiveStreamSettings(
    @Body() body: UpdateLiveStreamSettingsAdminBody,
    @UploadedFiles()
    files: Record<keyof Pick<typeof body, 'firstBannerImage' | 'secondBannerImage'>, Express.Multer.File[]>,
  ): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsAdminService.updateGlobalLiveStreamSettings(
      Object.assign<typeof body, Partial<typeof body>>(body, {
        firstBannerImage: files?.firstBannerImage ? files.firstBannerImage[0] : body.firstBannerImage,
        secondBannerImage: files?.secondBannerImage ? files.secondBannerImage[0] : body.secondBannerImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Find live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @Get('/settings/:creatorId')
  public async findLiveStreamSettings(
    @Param() params: CreatorsByIdCommonParams,
  ): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsAdminService.findLiveStreamSettings(params.creatorId);
  }

  @ApiOperation({ summary: 'Update live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'firstBannerImage', maxCount: 1 },
      { name: 'secondBannerImage', maxCount: 1 },
    ]),
  )
  @Patch('/settings/:creatorId')
  public async updateLiveStreamSettings(
    @Param() params: CreatorsByIdCommonParams,
    @Body() body: UpdateLiveStreamSettingsCreatorBody,
    @UploadedFiles()
    files: Record<keyof Pick<typeof body, 'firstBannerImage' | 'secondBannerImage'>, Express.Multer.File[]>,
  ): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsAdminService.updateLiveStreamSettings(
      params.creatorId,
      Object.assign<typeof body, Partial<typeof body>>(body, {
        firstBannerImage: files?.firstBannerImage ? files.firstBannerImage[0] : body.firstBannerImage,
        secondBannerImage: files?.secondBannerImage ? files.secondBannerImage[0] : body.secondBannerImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Kill the edge-proxy rebroadcast for a live stream' })
  @HttpCode(HttpStatus.OK)
  @Post('/one/by-id/:liveStreamId/edge/kill')
  public async killEdgeRebroadcast(@Param() params: LiveStreamCommonParams): Promise<void> {
    const slug = await this.streamEdgeService.resolveKickSlug(params.liveStreamId);

    await this.streamEdgeService.kill(slug);
    this.liveStreamsGateway.sendToLiveStream(params.liveStreamId, WebSocketEvent.STREAM_REBROADCAST_KILLED, {
      slug,
      liveStreamId: params.liveStreamId,
    });
  }

  @ApiOperation({ summary: 'Unkill the edge-proxy rebroadcast for a live stream' })
  @HttpCode(HttpStatus.OK)
  @Post('/one/by-id/:liveStreamId/edge/unkill')
  public async unkillEdgeRebroadcast(@Param() params: LiveStreamCommonParams): Promise<void> {
    const slug = await this.streamEdgeService.resolveKickSlug(params.liveStreamId);

    await this.streamEdgeService.unkill(slug);
  }
}
