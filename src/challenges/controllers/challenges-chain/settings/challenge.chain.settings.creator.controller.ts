import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateSettingsChainBody } from 'src/challenges/dto/request/body/settings/create-settings-chain.body';
import { UpdateSettingsChainBody } from 'src/challenges/dto/request/body/settings/update-settings-chain.body';
import { ChainIdParams } from 'src/challenges/dto/request/param/chain-id.param';
import { ChainSettingsResponse } from 'src/challenges/dto/response/settings/chain-settings.response';
import { ChallengesChainCreatorSettingsService } from 'src/challenges/services/challenges-chain/settings/challenges-chain-creator-settings.service';

@ApiTags('Challenge chain settings [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.CHALLENGES_MANAGEMENT])
@Controller('/creator/chain/challenges')
export class ChainCreatorSettingsController {
  constructor(private readonly challengesSettingsService: ChallengesChainCreatorSettingsService) {}

  @ApiOperation({ summary: 'Add settings to existing chain' })
  @TransformResponse(ChainSettingsResponse)
  @Post('/:chainId/settings')
  public async addSettingsToChain(
    @User() user: Express.User,
    @Param() param: ChainIdParams,
    @Body() payload: CreateSettingsChainBody,
  ): Promise<ChainSettingsResponse> {
    return await this.challengesSettingsService.createChainSetting(param.chainId, user, payload);
  }

  @ApiOperation({ summary: 'Update settings to existing chain' })
  @TransformResponse(ChainSettingsResponse)
  @Patch('/:chainId/settings')
  public async updateSettingsToChain(
    @User() user: Express.User,
    @Param() param: ChainIdParams,
    @Body() payload: UpdateSettingsChainBody,
  ): Promise<ChainSettingsResponse> {
    return await this.challengesSettingsService.updateChainSetting(param.chainId, user, payload);
  }

  @ApiOperation({ summary: 'Delete settings to existing chain' })
  @TransformResponse(ChainSettingsResponse)
  @Delete('/:chainId/settings')
  public async deleteSettingsToChain(
    @User() user: Express.User,
    @Param() param: ChainIdParams,
  ): Promise<ChainSettingsResponse> {
    return await this.challengesSettingsService.deleteChainSetting(param.chainId, user);
  }
}
