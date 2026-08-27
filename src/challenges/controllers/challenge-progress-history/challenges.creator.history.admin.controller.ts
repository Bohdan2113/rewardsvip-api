import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse } from '@app/common/shared/dto/response/paginated.response';
import { Body } from '@nestjs/common';
import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UpdateChallengePayoutStatusBody } from 'src/challenges/dto/request/body/update-challenge-payout-status.body';
import { ProgressIdParams } from 'src/challenges/dto/request/param/progress-id.param';
import { ChallengeProgressHistoryAdminQuery } from 'src/challenges/dto/request/query/challenge-progress-history.admin.query';
import { ChallengeHistoryCreatorResponse } from 'src/challenges/dto/response/challenge.history.creator.response';
import { ChallengesProgressHistoryAdminService } from 'src/challenges/services/challenges-admin-history.service';

@ApiTags('Challenges Creator History [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin/challenges/progress-history')
export class ChallengesProgressHistoryAdminController {
  constructor(private readonly challengesProgressHistoryAdminService: ChallengesProgressHistoryAdminService) {}

  @ApiOperation({ summary: 'Get Creator Subscribers progress' })
  @TransformResponse(PaginatedResponse(ChallengeHistoryCreatorResponse))
  @Get('/all')
  public async getAll(@Query() query: ChallengeProgressHistoryAdminQuery) {
    return await this.challengesProgressHistoryAdminService.getAllProgressChallenges(query);
  }

  @ApiOperation({ summary: 'Change cash bonus release status' })
  @TransformResponse(ChallengeHistoryCreatorResponse)
  @Patch('/cash-release-status/:progressId')
  public async changeCashPayoutStatus(
    @Param() param: ProgressIdParams,
    @Body() body: UpdateChallengePayoutStatusBody,
  ): Promise<ChallengeHistoryCreatorResponse> {
    return await this.challengesProgressHistoryAdminService.changeCashPayoutStatus(param.progressId, body);
  }
}
