import { Body, Controller, Get, Patch, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UpdateSettingsMetadataCreatorBody } from 'src/settings/dto/requests/body/update-settings-metadata.creator.body';
import { SettingsMetadataCreatorResponse } from 'src/settings/dto/responses/settings-metadata.creator.response';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { UpdateSettingsCreatorBody } from '../dto/requests/body/update-settings.creator.body';
import { SettingsCreatorResponse } from '../dto/responses/settings.creator.response';
import { SettingsCreatorService } from '../services/settings.creator.service';
import { SettingsFiles, SettingsMetadataFiles } from '../settings.interface';

@ApiTags('Settings [AS CREATOR]')
@Controller('/creator/settings')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.SETTINGS_MANAGEMENT])
export class SettingsCreatorController {
  constructor(private readonly settingsCreatorService: SettingsCreatorService) {}

  @ApiOperation({ summary: 'Get my creator settings' })
  @TransformResponse(SettingsCreatorResponse)
  @Get('/')
  public async getSettings(@User() user: Express.User): Promise<SettingsCreatorResponse> {
    return this.settingsCreatorService.getSettings(user.id);
  }

  @ApiOperation({ summary: 'Get my creator settings metadata' })
  @TransformResponse(SettingsMetadataCreatorResponse)
  @Get('/metadata')
  public async getSettingsMetadata(@User() user: Express.User): Promise<SettingsMetadataCreatorResponse> {
    return this.settingsCreatorService.getSettingsMetadata(user.id);
  }

  @ApiOperation({ summary: 'Update my creator settings' })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'siteIcon', maxCount: 1 },
      { name: 'siteWallpaper', maxCount: 1 },
      { name: 'siteBanner', maxCount: 1 },
      { name: 'casesBanner', maxCount: 1 },
      { name: 'offersBanner', maxCount: 1 },
      { name: 'storesBanner', maxCount: 1 },
      { name: 'wagersBanner', maxCount: 1 },
      { name: 'eventsBanner', maxCount: 1 },
      { name: 'questsBanner', maxCount: 1 },
      { name: 'rafflesBanner', maxCount: 1 },
      { name: 'defaultBanner', maxCount: 1 },
      { name: 'homepageBanner', maxCount: 1 },
      { name: 'leaderboardsBanner', maxCount: 1 },
      { name: 'siteBlockOneIcon', maxCount: 1 },
      { name: 'siteBlockTwoIcon', maxCount: 1 },
      { name: 'siteBlockThreeIcon', maxCount: 1 },
    ]),
  )
  @TransformResponse(SettingsCreatorResponse)
  @Patch('/')
  public async updateSettings(
    @User() user: Express.User,
    @Body() body: UpdateSettingsCreatorBody,
    @UploadedFiles() files: SettingsFiles,
  ): Promise<SettingsCreatorResponse> {
    return this.settingsCreatorService.updateSettings(
      user.id,
      Object.assign<typeof body, Pick<typeof body, keyof SettingsFiles>>(body, {
        siteIcon: files?.siteIcon ? files.siteIcon[0] : body.siteIcon,
        siteWallpaper: files?.siteWallpaper ? files.siteWallpaper[0] : body.siteWallpaper,
        siteBanner: files?.siteBanner ? files.siteBanner[0] : body.siteBanner,
        casesBanner: files?.casesBanner ? files.casesBanner[0] : body.casesBanner,
        offersBanner: files?.offersBanner ? files.offersBanner[0] : body.offersBanner,
        storesBanner: files?.storesBanner ? files.storesBanner[0] : body.storesBanner,
        wagersBanner: files?.wagersBanner ? files.wagersBanner[0] : body.wagersBanner,
        eventsBanner: files?.eventsBanner ? files.eventsBanner[0] : body.eventsBanner,
        questsBanner: files?.questsBanner ? files.questsBanner[0] : body.questsBanner,
        rafflesBanner: files?.rafflesBanner ? files.rafflesBanner[0] : body.rafflesBanner,
        defaultBanner: files?.defaultBanner ? files.defaultBanner[0] : body.defaultBanner,
        homepageBanner: files?.homepageBanner ? files.homepageBanner[0] : body.homepageBanner,
        leaderboardsBanner: files?.leaderboardsBanner ? files.leaderboardsBanner[0] : body.leaderboardsBanner,
        siteBlockOneIcon: files?.siteBlockOneIcon ? files.siteBlockOneIcon[0] : body.siteBlockOneIcon,
        siteBlockTwoIcon: files?.siteBlockTwoIcon ? files.siteBlockTwoIcon[0] : body.siteBlockTwoIcon,
        siteBlockThreeIcon: files?.siteBlockThreeIcon ? files.siteBlockThreeIcon[0] : body.siteBlockThreeIcon,
      }),
    );
  }

  @ApiOperation({ summary: 'Update my creator settings metadata' })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'favicon', maxCount: 1 },
      { name: 'ogImage', maxCount: 1 },
      { name: 'appleTouchIcon', maxCount: 1 },
    ]),
  )
  @TransformResponse(SettingsMetadataCreatorResponse)
  @Patch('/metadata')
  public async updateSettingsMetadata(
    @User() user: Express.User,
    @Body() body: UpdateSettingsMetadataCreatorBody,
    @UploadedFiles() files: SettingsMetadataFiles,
  ): Promise<SettingsMetadataCreatorResponse> {
    return this.settingsCreatorService.updateSettingsMetadata(
      user.id,
      Object.assign<typeof body, Pick<typeof body, keyof SettingsMetadataFiles>>(body, {
        favicon: files?.favicon ? files.favicon[0] : body.favicon,
        ogImage: files?.ogImage ? files.ogImage[0] : body.ogImage,
        appleTouchIcon: files?.appleTouchIcon ? files.appleTouchIcon[0] : body.appleTouchIcon,
      }),
    );
  }
}
