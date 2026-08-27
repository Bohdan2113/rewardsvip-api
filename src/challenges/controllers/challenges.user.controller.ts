import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { ImageFilePipe } from '@app/common/shared/pipes/image-file.pipe';
import { Body, Controller, Get, Param, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiExtraModels, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreatorsBySlugCommonParams } from '../../creators/dto/requests/params/creators-by-slug.common.params';
import { AutoReviewBody } from '../dto/request/body/review/auto-review.body';
import { BaseReviewBody } from '../dto/request/body/review/base-review.body';
import { ManualReviewBody } from '../dto/request/body/review/manual-review.body';
import { ChallengeIdParams } from '../dto/request/param/challenge-id.param';
import { CreatorIdParams } from '../dto/request/param/creator-id.param';
import { ProgressIdParams } from '../dto/request/param/progress-id.param';
import { ChallengesUserQuery } from '../dto/request/query/challenges-user.query';
import { ChallengesHistoryQuery } from '../dto/request/query/challenges.history.query';
import { ChallengeHistoryUserResponse } from '../dto/response/challenge.history.user.response';
import { ChallengeUserResponse } from '../dto/response/challenge.user.response';
import { ChallengeUserStatsResponse } from '../dto/response/stats/challenge.user.stats.response';
import { UserChallengeProgressResponse } from '../dto/response/user-challenge-progress.response';
import { WagerFilterResponse } from '../dto/response/wager.filter.response';
import { ChallengeReviewSchema } from '../dto/swagger-schema/body.schema';
import { ChallengesHistoryService } from '../services/challenges-history.service';
import { ChallengesUserService } from '../services/challenges-user.service';

@ApiTags('Challenges [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/challenges')
export class ChallengesUserController {
  constructor(
    private readonly challengesService: ChallengesUserService,
    private readonly challengesHistoryService: ChallengesHistoryService,
  ) {}

  @ApiOperation({ summary: 'Claim Challenge Reward' })
  @TransformResponse(UserChallengeProgressResponse)
  @Post('/claim/:progressId')
  public async claimReward(
    @User() user: Express.User,
    @Param() param: ProgressIdParams,
  ): Promise<UserChallengeProgressResponse> {
    return await this.challengesService.claimReward(user, param.progressId);
  }

  @ApiOperation({ summary: 'Get All Global Challenges' })
  @TransformResponse(PaginatedResponse(ChallengeUserResponse))
  @Get('global/all')
  public async getAllGlobalChallenges(
    @User() user: Express.User,
    @Query() query: ChallengesUserQuery,
  ): Promise<PaginatedResponseShape<ChallengeUserResponse>> {
    return await this.challengesService.getAllGeneralChallenges(user.id, query);
  }

  @ApiOperation({ summary: 'Get All Challenge By Creator' })
  @TransformResponse(PaginatedResponse(ChallengeUserResponse))
  @Get('/all/:creatorSlug')
  public async getAll(
    @User() user: Express.User,
    @Query() query: ChallengesUserQuery,
    @Param() param: CreatorsBySlugCommonParams,
  ): Promise<PaginatedResponseShape<ChallengeUserResponse>> {
    return await this.challengesService.getAllChallenges(param.creatorSlug, user.id, query);
  }

  @ApiOperation({ summary: 'Get All Wager Reward Filters' })
  @TransformResponse(WagerFilterResponse)
  @Get('/all/:creatorSlug/wager-reward-filters')
  public async getAllWagerRewardFilter(@Param() param: CreatorsBySlugCommonParams): Promise<WagerFilterResponse[]> {
    return await this.challengesService.getAllWagerRewardFilter(param.creatorSlug);
  }

  @ApiOperation({ summary: 'Get Creator One Store Challenge' })
  @TransformResponse(ChallengeUserResponse)
  @Get('/one/:challengeId')
  public async getOne(@User() user: Express.User, @Param() param: ChallengeIdParams): Promise<ChallengeUserResponse> {
    return await this.challengesService.getOneChallenge(user, param.challengeId);
  }

  @ApiOperation({ summary: 'Get All Challenges History' })
  @TransformResponse(PaginatedResponse(ChallengeHistoryUserResponse))
  @Get('/history/all')
  public async getAllHistory(
    @User() user: Express.User,
    @Query() query: ChallengesHistoryQuery,
  ): Promise<PaginatedResponseShape<ChallengeHistoryUserResponse>> {
    return await this.challengesHistoryService.getAllChallengesHistory(user.id, query);
  }

  @ApiOperation({ summary: 'Get All Challenges stats By Creator' })
  @TransformResponse(ChallengeUserStatsResponse)
  @Get('/stats/all/:creatorId')
  public async getAllStats(
    @User() user: Express.User,
    @Param() param: CreatorIdParams,
  ): Promise<ChallengeUserStatsResponse> {
    return await this.challengesHistoryService.getAllChallengesStats(user.id, param.creatorId);
  }

  @ApiExtraModels(AutoReviewBody, ManualReviewBody)
  @ApiOperation({ summary: 'Send for Review' })
  @TransformResponse(UserChallengeProgressResponse)
  @UseInterceptors(FileInterceptor('proofImageKey'))
  @ApiBody(ChallengeReviewSchema)
  @Post('/send-for-review')
  public async sendForReview(
    @User() user: Express.User,
    @Body() body: BaseReviewBody,
    @UploadedFile(ImageFilePipe(false)) proofImageKey: Express.Multer.File,
  ): Promise<UserChallengeProgressResponse> {
    return await this.challengesService.sendForReview(
      user,
      Object.assign<typeof body, Pick<typeof body, 'proofImageKey'>>(body, {
        proofImageKey: proofImageKey ?? body.proofImageKey,
      }),
    );
  }
}
