import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { LootboxesByIdCommonParams } from '../dto/requests/params/lootboxes-by-id.common.params';
import { LootboxesBySlugCommonParams } from '../dto/requests/params/lootboxes-by-slug.common.params';
import { LootboxesHistoryCommonParams } from '../dto/requests/params/lootboxes-history.common.params';
import { FindLootboxesOpenHistoryUserQuery } from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesTopHistoryUserQuery } from '../dto/requests/query/find-lootboxes-top-history.public.query';
import { FindLootboxesPublicQuery } from '../dto/requests/query/find-lootboxes.public.query';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';
import { LootboxesPublicService } from '../services/lootboxes.public.service';

@SkipAuth()
@ApiTags('Lootboxes [AS PUBLIC]')
@Controller('/public/lootboxes')
export class LootboxesPublicController {
  constructor(private readonly lootboxesPublicService: LootboxesPublicService) {}

  @ApiOperation({ summary: 'Find lootboxes' })
  @TransformResponse(PaginatedResponse(LootboxIdentityPublicResponse))
  @Get('/all')
  public async findManyLootboxes(
    @Query() query: FindLootboxesPublicQuery,
  ): Promise<PaginatedResponseShape<LootboxIdentityPublicResponse>> {
    return await this.lootboxesPublicService.findAllLootboxes(query);
  }

  @ApiOperation({ summary: 'Find one lootbox by ID' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-id/:lootboxId')
  public async findOneLootboxById(@Param() params: LootboxesByIdCommonParams): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesPublicService.findOneLootboxById(params.lootboxId);
  }

  @ApiOperation({ summary: 'Find one lootbox by SLUG' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-slug/:lootboxSlug')
  public async findOneLootbox(@Param() params: LootboxesBySlugCommonParams): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesPublicService.findOneLootboxBySlug(params.lootboxSlug);
  }

  @ApiOperation({ summary: 'Find open lootbox history' })
  @TransformResponse(PaginatedResponse(LootboxOpenHistoryUserResponse))
  @Get('/open-history/all')
  public async findManyLootboxesOpenHistory(
    @Query() query: FindLootboxesOpenHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    return await this.lootboxesPublicService.findAllLootboxesHistory(query);
  }

  @ApiOperation({ summary: 'Find top lootbox history' })
  @TransformResponse(PaginatedResponse(LootboxOpenHistoryUserResponse))
  @Get('/top-history/all')
  public async findManyLootboxesTopHistory(
    @Query() query: FindLootboxesTopHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    return await this.lootboxesPublicService.findTopLootboxesHistory(query);
  }

  @ApiOperation({ summary: 'Find one lootbox history' })
  @TransformResponse(LootboxOpenHistoryUserResponse)
  @Get('/open-history/one/:historyId')
  public async findOneLootboxesOpenHistory(
    @Param() params: LootboxesHistoryCommonParams,
  ): Promise<LootboxOpenHistoryUserResponse> {
    return await this.lootboxesPublicService.findOneLootboxHistory(params.historyId);
  }
}
