import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChallengeProgressHistoryReviewsCreatorQuery } from 'src/challenges/dto/request/query/challenge-progress-history-reviews.creator.query';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ProgressIdParams } from '../dto/request/param/progress-id.param';
import { UserChallengeProgressReviewResponse } from '../dto/response/user-challenge-progress-review.response';
import { ChallengesCreatorReviewService } from '../services/challenges-creator-review.creator.service';

@ApiTags('Challenges Review [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.CHALLENGES_MANAGEMENT])
@Controller('/creator-review/challenges')
export class ChallengesReviewCreatorController {
  constructor(private readonly challengesCreatorReviewService: ChallengesCreatorReviewService) {}

  @ApiOperation({ summary: 'Get Creator Progress Challenges for review' })
  @TransformResponse(PaginatedResponse(UserChallengeProgressReviewResponse))
  @Get('/all/review')
  public async getAllReview(
    @User() user: Express.User,
    @Query() query: ChallengeProgressHistoryReviewsCreatorQuery,
  ): Promise<PaginatedResponseShape<UserChallengeProgressReviewResponse>> {
    return await this.challengesCreatorReviewService.getAllChallengesForReview(user, query);
  }

  @ApiOperation({ summary: 'Accept Challenge' })
  @Post('/accept/:progressId')
  @HttpCode(HttpStatus.OK)
  public async acceptChallenge(@User() user: Express.User, @Param() param: ProgressIdParams) {
    return await this.challengesCreatorReviewService.acceptChallenge(param.progressId, user);
  }

  @ApiOperation({ summary: 'Decline Challenge' })
  @Post('/decline/:progressId')
  @HttpCode(HttpStatus.OK)
  public async declineChallenge(@User() user: Express.User, @Param() param: ProgressIdParams) {
    await this.challengesCreatorReviewService.declineChallenge(param.progressId, user);
  }
}
