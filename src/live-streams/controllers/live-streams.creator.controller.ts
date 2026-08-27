import { StaffPermission, UserRole } from '@app/common/prisma/.generated/client';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Get, Param, Patch, Post, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { BanUserInLiveStreamCreatorBody } from 'src/live-streams/dto/requests/body/ban-user-in-live-stream-chat.creator.body';
import { UpdateLiveStreamMessageCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-message.creator.body';
import { UpdateLiveStreamSettingsCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-settings.creator.body';
import { LiveStreamMessageCommonParams } from 'src/live-streams/dto/requests/params/live-stream-message.common.params';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';
import { LiveStreamBanCreatorResponse } from 'src/live-streams/dto/responses/live-stream-ban.creator.response';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { LiveStreamSettingsPublicResponse } from 'src/live-streams/dto/responses/live-stream-settings.public.response';
import { LiveStreamsCreatorService } from 'src/live-streams/services/common/live-streams.creator.service';

@ApiTags('Live Streams [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.LIVE_STREAMS_MANAGEMENT])
@Controller('/creator/live-streams')
export class LiveStreamsCreatorController {
  constructor(private readonly liveStreamsCreatorService: LiveStreamsCreatorService) {}

  @ApiOperation({ summary: 'Ban user in live stream' })
  @TransformResponse(LiveStreamMessagePublicResponse)
  @Post('/one/by-id/:liveStreamId/bans')
  public async banUserInLiveStream(
    @User() user: Express.User,
    @Param() params: LiveStreamCommonParams,
    @Body() body: BanUserInLiveStreamCreatorBody,
  ): Promise<LiveStreamBanCreatorResponse> {
    return await this.liveStreamsCreatorService.banUserInLiveStream(user.id, params.liveStreamId, body);
  }

  @ApiOperation({ summary: 'Update one live stream message by ID' })
  @TransformResponse(LiveStreamMessagePublicResponse)
  @Patch('/one/by-id/:liveStreamId/messages/one/by-id/:messageId')
  public async updateLiveStreamMessage(
    @User() user: Express.User,
    @Param() params: LiveStreamMessageCommonParams,
    @Body() body: UpdateLiveStreamMessageCreatorBody,
  ): Promise<LiveStreamMessagePublicResponse> {
    return await this.liveStreamsCreatorService.updateLiveStreamMessage(user.id, params, body);
  }

  @ApiOperation({ summary: 'Find live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @Get('/settings')
  public async findLiveStreamSettings(@User() user: Express.User): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsCreatorService.findLiveStreamSettings(user.id);
  }

  @ApiOperation({ summary: 'Update live stream settings' })
  @TransformResponse(LiveStreamSettingsPublicResponse)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'firstBannerImage', maxCount: 1 },
      { name: 'secondBannerImage', maxCount: 1 },
    ]),
  )
  @Patch('/settings')
  public async updateLiveStreamSettings(
    @User() user: Express.User,
    @Body() body: UpdateLiveStreamSettingsCreatorBody,
    @UploadedFiles()
    files: Record<keyof Pick<typeof body, 'firstBannerImage' | 'secondBannerImage'>, Express.Multer.File[]>,
  ): Promise<LiveStreamSettingsPublicResponse> {
    return await this.liveStreamsCreatorService.updateLiveStreamSettings(
      user.id,
      Object.assign<typeof body, Partial<typeof body>>(body, {
        firstBannerImage: files?.firstBannerImage ? files.firstBannerImage[0] : body.firstBannerImage,
        secondBannerImage: files?.secondBannerImage ? files.secondBannerImage[0] : body.secondBannerImage,
      }),
    );
  }
}
