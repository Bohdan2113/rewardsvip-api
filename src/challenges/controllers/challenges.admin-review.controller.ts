import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChallengeProgressHistoryReviewsAdminQuery } from 'src/challenges/dto/request/query/challenge-progress-history-reviews.admin.query';
import { ChallengesAdminReviewService } from 'src/challenges/services/challenges-creator-review.admin.service';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ProgressIdParams } from '../dto/request/param/progress-id.param';
import { UserChallengeProgressReviewResponse } from '../dto/response/user-challenge-progress-review.response';

@ApiTags('Challenges Review [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin-review/challenges')
export class ChallengesReviewAdminController {
  constructor(private readonly challengesAdminReviewService: ChallengesAdminReviewService) {}

  @ApiOperation({ summary: 'Get Creator Progress Challenges for review' })
  @TransformResponse(PaginatedResponse(UserChallengeProgressReviewResponse))
  @Get('/all/review')
  public async getAllReview(
    @Query() query: ChallengeProgressHistoryReviewsAdminQuery,
  ): Promise<PaginatedResponseShape<UserChallengeProgressReviewResponse>> {
    return await this.challengesAdminReviewService.getAllChallengesForReview(query);
  }

  @ApiOperation({ summary: 'Accept Challenge' })
  @Post('/accept/:progressId')
  @HttpCode(HttpStatus.OK)
  public async acceptChallenge(@Param() param: ProgressIdParams) {
    return await this.challengesAdminReviewService.acceptChallenge(param.progressId);
  }

  @ApiOperation({ summary: 'Decline Challenge' })
  @Post('/decline/:progressId')
  @HttpCode(HttpStatus.OK)
  public async declineChallenge(@Param() param: ProgressIdParams) {
    await this.challengesAdminReviewService.declineChallenge(param.progressId);
  }
}
