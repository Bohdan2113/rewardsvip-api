import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateSettingsChainBody } from 'src/challenges/dto/request/body/settings/create-settings-chain.body';
import { UpdateSettingsChainBody } from 'src/challenges/dto/request/body/settings/update-settings-chain.body';
import { ChainIdParams } from 'src/challenges/dto/request/param/chain-id.param';
import { ChainSettingsResponse } from 'src/challenges/dto/response/settings/chain-settings.response';
import { ChallengesChainAdminSettingsService } from 'src/challenges/services/challenges-chain/settings/challenges-chain-admin-settings.service';
import { AllowedAdminPermissions } from '../../../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../../../libs/common/src/shared/decorators/roles.decorator';

@ApiTags('Challenge chain settings [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin/chain/challenges')
export class ChainAdminSettingsController {
  constructor(private readonly challengesSettingsService: ChallengesChainAdminSettingsService) {}

  @ApiOperation({ summary: 'Add settings to existing chain' })
  @TransformResponse(ChainSettingsResponse)
  @Post('/:chainId/settings')
  public async addSettingsToChain(
    @Param() param: ChainIdParams,
    @Body() payload: CreateSettingsChainBody,
  ): Promise<ChainSettingsResponse> {
    return await this.challengesSettingsService.createChainSetting(param.chainId, payload);
  }

  @ApiOperation({ summary: 'Update settings to existing chain' })
  @TransformResponse(ChainSettingsResponse)
  @Patch('/:chainId/settings')
  public async updateSettingsToChain(
    @Param() param: ChainIdParams,
    @Body() payload: UpdateSettingsChainBody,
  ): Promise<ChainSettingsResponse> {
    return await this.challengesSettingsService.updateChainSetting(param.chainId, payload);
  }

  @ApiOperation({ summary: 'Delete settings to existing chain' })
  @TransformResponse(ChainSettingsResponse)
  @Delete('/:chainId/settings')
  public async deleteSettingsToChain(@Param() param: ChainIdParams): Promise<ChainSettingsResponse> {
    return await this.challengesSettingsService.deleteChainSetting(param.chainId);
  }
}
