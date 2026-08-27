import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { Controller, Get, Param, Query, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { CreatorsBySlugCommonParams } from '../../creators/dto/requests/params/creators-by-slug.common.params';
import { ChallengesUserQuery } from '../dto/request/query/challenges-user.query';
import { ChainResponse } from '../dto/response/chain/chain.response';
import { ChallengeClaimsResponse } from '../dto/response/chalange-claims.response';
import { ChallengeResponse } from '../dto/response/challenge.response';
import { WagerFilterResponse } from '../dto/response/wager.filter.response';
import { ChallengesPublicService } from '../services/challenges-public.service';

@SkipAuth()
@ApiTags('Challenges [AS PUBLIC]')
@Controller('/public/challenges')
export class ChallengesPublicController {
  constructor(private readonly challengesService: ChallengesPublicService) {}

  @ApiOperation({ summary: 'Get All Challenge By Creator' })
  @TransformResponse(PaginatedResponse(ChallengeResponse))
  @Get('/all/:creatorSlug')
  public async getAll(
    @Query() query: ChallengesUserQuery,
    @Param() param: CreatorsBySlugCommonParams,
  ): Promise<PaginatedResponseShape<ChallengeResponse>> {
    return await this.challengesService.getAllChallenges(param.creatorSlug, query);
  }

  @ApiOperation({ summary: 'Get All Wager Reward Filters' })
  @TransformResponse(WagerFilterResponse)
  @Get('/all/:creatorSlug/wager-reward-filters')
  public async getAllWagerRewardFilter(@Param() param: CreatorsBySlugCommonParams): Promise<WagerFilterResponse[]> {
    return await this.challengesService.getAllWagerRewardFilter(param.creatorSlug);
  }

  @ApiOperation({ summary: 'Get All Chains' })
  @TransformResponse(PaginatedResponse(ChainResponse))
  @Get('/all/:creatorSlug')
  public async getAllChains(
    @Param() param: CreatorsBySlugCommonParams,
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<ChainResponse>> {
    return await this.challengesService.getAllChains(param.creatorSlug, query);
  }

  @ApiOperation({ summary: 'Get challenges top' })
  @TransformResponse(ChallengeClaimsResponse)
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(60_000)
  @Get('/completed/top')
  public async getCompletedTop(): Promise<ChallengeClaimsResponse> {
    return await this.challengesService.getCompletedTop();
  }
}
