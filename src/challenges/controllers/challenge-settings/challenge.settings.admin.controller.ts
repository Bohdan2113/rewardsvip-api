import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateChallengeSettingsBody } from 'src/challenges/dto/request/body/settings/create-settings-challenge.body';
import { UpdateChallengeSettingsBody } from 'src/challenges/dto/request/body/settings/update-settings-challenge.body';
import { ChallengeIdParams } from 'src/challenges/dto/request/param/challenge-id.param';
import { ChallengeSettingsResponse } from 'src/challenges/dto/response/settings/challenge-settings.response';
import { ChallengesAdminSettingsService } from 'src/challenges/services/challenge-settings/challenges-admin-settings.service';
import { AllowedAdminPermissions } from '../../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';

@ApiTags('Challenge settings [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin/challenges')
export class ChallengeAdminSettingsController {
  constructor(private readonly challengesSettingsService: ChallengesAdminSettingsService) {}

  @ApiOperation({ summary: 'Add settings to existing Challenge' })
  @TransformResponse(ChallengeSettingsResponse)
  @Post('/:challengeId/settings')
  public async addSettingsToChallenge(
    @Param() param: ChallengeIdParams,
    @Body() payload: CreateChallengeSettingsBody,
  ): Promise<ChallengeSettingsResponse> {
    return await this.challengesSettingsService.createChallengeSetting(param.challengeId, payload);
  }

  @ApiOperation({ summary: 'Update settings to existing Challenge' })
  @TransformResponse(ChallengeSettingsResponse)
  @Patch('/:challengeId/settings')
  public async updateSettingsToChallenge(
    @Param() param: ChallengeIdParams,
    @Body() payload: UpdateChallengeSettingsBody,
  ): Promise<ChallengeSettingsResponse> {
    return await this.challengesSettingsService.updateChallengeSetting(param.challengeId, payload);
  }

  @ApiOperation({ summary: 'Delete settings to existing Challenge' })
  @TransformResponse(ChallengeSettingsResponse)
  @Delete('/:challengeId/settings')
  public async deleteSettingsToChallenge(@Param() param: ChallengeIdParams): Promise<ChallengeSettingsResponse> {
    return await this.challengesSettingsService.deleteChallengeSetting(param.challengeId);
  }
}
