import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CreatorsByIdCommonParams } from '../dto/requests/params/creators-by-id.common.params';
import { CreatorsBySlugCommonParams } from '../dto/requests/params/creators-by-slug.common.params';
import { FindCreatorsPublicQuery } from '../dto/requests/query/find-creators.public.query';
import { CreatorMetadataPublicResponse } from '../dto/responses/creator-metadata.public.response';
import { CreatorPublicResponse } from '../dto/responses/creator.public.response';
import { CreatorsPublicService } from '../services/creators.public.service';

@SkipAuth()
@ApiTags('Creators [AS PUBLIC]')
@Controller('/public/creators')
export class CreatorsPublicController {
  constructor(private readonly creatorsPublicService: CreatorsPublicService) {}

  @ApiOperation({ summary: 'Find creators' })
  @TransformResponse(PaginatedResponse(CreatorPublicResponse))
  @Get('/')
  public async findAllCreators(
    @Query() query: FindCreatorsPublicQuery,
  ): Promise<PaginatedResponseShape<CreatorPublicResponse>> {
    return await this.creatorsPublicService.findAllCreators(query);
  }

  @ApiOperation({ summary: 'Get creator by ID' })
  @TransformResponse(CreatorPublicResponse)
  @Get('/:creatorId')
  public async findCreatorById(@Param() params: CreatorsByIdCommonParams): Promise<CreatorPublicResponse> {
    return await this.creatorsPublicService.findOneCreatorById(params.creatorId);
  }

  @ApiOperation({ summary: 'Get creator by slug' })
  @TransformResponse(CreatorPublicResponse)
  @Get('/by-slug/:creatorSlug')
  public async findCreatorBySlug(@Param() params: CreatorsBySlugCommonParams): Promise<CreatorPublicResponse> {
    return await this.creatorsPublicService.findOneCreatorBySlug(params.creatorSlug);
  }

  @ApiOperation({ summary: 'Get creator metadata by slug' })
  @TransformResponse(CreatorMetadataPublicResponse)
  @Get('/by-slug/:creatorSlug/metadata')
  public async findCreatorMetdataBySlug(
    @Param() params: CreatorsBySlugCommonParams,
  ): Promise<CreatorMetadataPublicResponse> {
    return await this.creatorsPublicService.findCreatorMetadataBySlug(params.creatorSlug);
  }
}
