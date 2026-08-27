import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { CreatorsByIdCommonParams } from '../../creators/dto/requests/params/creators-by-id.common.params';
import { CreateSettingJobBody } from '../dto/requests/body/create-setting-job.body';
import { UpdateSettingJobBody } from '../dto/requests/body/update-setting-job.body';
import { WalletSettingIdParam } from '../dto/requests/params/wallet-setting.params';
import { WalletSettingCreatorResponse } from '../dto/response/wallet-setting.creator.response';
import { WalletsAdminService } from '../services/wallets.admin.service';

@ApiTags('Wallets [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.WALLETS_MANAGEMENT])
@Controller('/admin/wallet')
export class WalletAdminController {
  constructor(private readonly walletSettingsService: WalletsAdminService) {}

  @ApiOperation({ summary: 'Read Setting' })
  @TransformResponse(WalletSettingCreatorResponse)
  @Get('/settings/:creatorId')
  public async getAllWalletSettings(
    @Param() params: CreatorsByIdCommonParams,
  ): Promise<WalletSettingCreatorResponse | null> {
    return await this.walletSettingsService.getAllWalletSettings(params.creatorId);
  }

  @ApiOperation({ summary: 'Create Setting' })
  @TransformResponse(WalletSettingCreatorResponse)
  @Post('/settings/:creatorId')
  public async createWalletSetting(
    @Param() params: CreatorsByIdCommonParams,
    @Body() body: CreateSettingJobBody,
  ): Promise<WalletSettingCreatorResponse> {
    return await this.walletSettingsService.createWalletSetting(params.creatorId, body);
  }

  @ApiOperation({ summary: 'Update task' })
  @TransformResponse(WalletSettingCreatorResponse)
  @Patch('/settings/:settingId')
  public async updateWalletSetting(
    @User() user: Express.User,
    @Body() body: UpdateSettingJobBody,
    @Param() param: WalletSettingIdParam,
  ): Promise<WalletSettingCreatorResponse> {
    return await this.walletSettingsService.updateWalletSetting(user.id, param.settingId, body);
  }

  @ApiOperation({ summary: 'Delete task' })
  @TransformResponse(WalletSettingCreatorResponse)
  @Delete('/settings/:settingId')
  public async deleteWalletSetting(
    @User() user: Express.User,
    @Param() param: WalletSettingIdParam,
  ): Promise<WalletSettingCreatorResponse> {
    return await this.walletSettingsService.deleteWalletSetting(user.id, param.settingId);
  }
}
