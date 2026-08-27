import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { CreateSettingJobBody } from '../dto/requests/body/create-setting-job.body';
import { UpdateSettingJobBody } from '../dto/requests/body/update-setting-job.body';
import { WalletSettingIdParam } from '../dto/requests/params/wallet-setting.params';
import { WalletSettingCreatorResponse } from '../dto/response/wallet-setting.creator.response';
import { WalletsCreatorService } from '../services/wallets.creator.service';

@ApiTags('Wallets [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.WALLETS_MANAGEMENT])
@Controller('/creator/wallet')
export class WalletCreatorController {
  constructor(private readonly walletSettingsService: WalletsCreatorService) {}

  @ApiOperation({ summary: 'Read Setting' })
  @TransformResponse(WalletSettingCreatorResponse)
  @Get('/settings')
  public async getAllWalletSettings(@User() user: Express.User): Promise<WalletSettingCreatorResponse | null> {
    return await this.walletSettingsService.getAllWalletSettings(user.id);
  }

  @ApiOperation({ summary: 'Create Setting' })
  @TransformResponse(WalletSettingCreatorResponse)
  @Post('/settings')
  public async createWalletSetting(
    @User() user: Express.User,
    @Body() body: CreateSettingJobBody,
  ): Promise<WalletSettingCreatorResponse> {
    return await this.walletSettingsService.createWalletSetting(user.id, body);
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
