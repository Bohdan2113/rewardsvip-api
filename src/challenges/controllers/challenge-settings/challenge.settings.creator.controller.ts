import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateChallengeSettingsBody } from 'src/challenges/dto/request/body/settings/create-settings-challenge.body';
import { UpdateChallengeSettingsBody } from 'src/challenges/dto/request/body/settings/update-settings-challenge.body';
import { ChallengeIdParams } from 'src/challenges/dto/request/param/challenge-id.param';
import { ChallengeSettingsResponse } from 'src/challenges/dto/response/settings/challenge-settings.response';
import { ChallengesCreatorSettingsService } from 'src/challenges/services/challenge-settings/challenges-creator-settings.service';

@ApiTags('Challenge chain settings [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedStaffPermissions([StaffPermission.CHALLENGES_MANAGEMENT])
@AllowedRoles([UserRole.CREATOR])
@Controller('/creator/challenges')
export class ChallengeCreatorSettingsController {
  constructor(private readonly challengesSettingsService: ChallengesCreatorSettingsService) {}

  @ApiOperation({ summary: 'Add settings to existing Challenge' })
  @TransformResponse(ChallengeSettingsResponse)
  @Post('/:challengeId/settings')
  public async addSettingsToChallenge(
    @User() user: Express.User,
    @Param() param: ChallengeIdParams,
    @Body() payload: CreateChallengeSettingsBody,
  ): Promise<ChallengeSettingsResponse> {
    return await this.challengesSettingsService.createChallengeSetting(param.challengeId, user, payload);
  }

  @ApiOperation({ summary: 'Update settings to existing Challenge' })
  @TransformResponse(ChallengeSettingsResponse)
  @Patch('/:challengeId/settings')
  public async updateSettingsToChallenge(
    @User() user: Express.User,
    @Param() param: ChallengeIdParams,
    @Body() payload: UpdateChallengeSettingsBody,
  ): Promise<ChallengeSettingsResponse> {
    return await this.challengesSettingsService.updateChallengeSetting(param.challengeId, user, payload);
  }

  @ApiOperation({ summary: 'Delete settings to existing Challenge' })
  @TransformResponse(ChallengeSettingsResponse)
  @Delete('/:challengeId/settings')
  public async deleteSettingsToChallenge(
    @User() user: Express.User,
    @Param() param: ChallengeIdParams,
  ): Promise<ChallengeSettingsResponse> {
    return await this.challengesSettingsService.deleteChallengeSetting(param.challengeId, user);
  }
}
