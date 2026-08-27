import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreatorsByIdCommonParams } from '../dto/requests/params/creators-by-id.common.params';
import { CreatorsBySlugCommonParams } from '../dto/requests/params/creators-by-slug.common.params';
import { FindCreatorsUserQuery } from '../dto/requests/query/find-creators.user.query';
import { CreatorUserResponse } from '../dto/responses/creator.user.response';
import { CreatorsUserService } from '../services/creators.user.service';

@ApiTags('Creators [AS USER]')
@Controller('/user/creators')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class CreatorsUserController {
  constructor(private readonly creatorsUserService: CreatorsUserService) {}

  @ApiOperation({ summary: 'Find creators' })
  @TransformResponse(PaginatedResponse(CreatorUserResponse))
  @Get('/')
  public async findAllCreators(
    @Query() query: FindCreatorsUserQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<CreatorUserResponse>> {
    return await this.creatorsUserService.findAllCreators(user.id, query);
  }

  @ApiOperation({ summary: 'Get creator by ID' })
  @TransformResponse(CreatorUserResponse)
  @Get('/:creatorId')
  public async findCreatorById(
    @Param() params: CreatorsByIdCommonParams,
    @User() user: Express.User,
  ): Promise<CreatorUserResponse> {
    return await this.creatorsUserService.findOneCreatorById(user.id, params.creatorId);
  }

  @ApiOperation({ summary: 'Get creator by slug' })
  @TransformResponse(CreatorUserResponse)
  @Get('/by-slug/:creatorSlug')
  public async findCreatorBySlug(
    @Param() params: CreatorsBySlugCommonParams,
    @User() user: Express.User,
  ): Promise<CreatorUserResponse> {
    return await this.creatorsUserService.findOneCreatorBySlug(user.id, params.creatorSlug);
  }

  @ApiOperation({ summary: 'Subscribe to creator' })
  @Post('/:creatorId/subscribe')
  public async subscribeCreator(@Param() params: CreatorsByIdCommonParams, @User() user: Express.User): Promise<void> {
    await this.creatorsUserService.subscribeCreator(user, params.creatorId);
  }

  @ApiOperation({ summary: 'Unsubscribe from creator' })
  @Post('/:creatorId/unsubscribe')
  public async unsubscribeCreator(
    @Param() params: CreatorsByIdCommonParams,
    @User() user: Express.User,
  ): Promise<void> {
    await this.creatorsUserService.unsubscribeCreator(user.id, params.creatorId);
  }
}
