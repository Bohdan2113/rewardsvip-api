import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse } from '@app/common/shared/dto/response/paginated.response';
import { Body } from '@nestjs/common';
import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UpdateChallengePayoutStatusBody } from 'src/challenges/dto/request/body/update-challenge-payout-status.body';
import { ProgressIdParams } from 'src/challenges/dto/request/param/progress-id.param';
import { ChallengeProgressHistoryCreatorQuery } from 'src/challenges/dto/request/query/challenge-progress-history.creator.query';
import { ChallengeHistoryCreatorResponse } from 'src/challenges/dto/response/challenge.history.creator.response';
import { ChallengesProgressHistoryCreatorService } from 'src/challenges/services/challenges-creator-history.service';

@ApiTags('Challenges Creator History [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.CHALLENGES_MANAGEMENT])
@Controller('/creator/challenges/progress-history')
export class ChallengesProgressHistoryCreatorController {
  constructor(private readonly challengesProgressHistoryCreatorService: ChallengesProgressHistoryCreatorService) {}

  @ApiOperation({ summary: 'Get Creator Subscribers progress' })
  @TransformResponse(PaginatedResponse(ChallengeHistoryCreatorResponse))
  @Get('/all')
  public async getAll(@User() user: Express.User, @Query() query: ChallengeProgressHistoryCreatorQuery) {
    return await this.challengesProgressHistoryCreatorService.getAllProgressChallenges(user.id, query);
  }

  @ApiOperation({ summary: 'Change cash bonus release status' })
  @TransformResponse(ChallengeHistoryCreatorResponse)
  @Patch('/cash-release-status/:progressId')
  public async changeCashPayoutStatus(
    @User() user: Express.User,
    @Param() param: ProgressIdParams,
    @Body() body: UpdateChallengePayoutStatusBody,
  ): Promise<ChallengeHistoryCreatorResponse> {
    return await this.challengesProgressHistoryCreatorService.changeCashPayoutStatus(user.id, param.progressId, body);
  }
}
