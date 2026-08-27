import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { UpdateLootboxFavoriteBody } from '../dto/requests/body/update-lootbox-favorite.body';
import { LootboxesByIdCommonParams } from '../dto/requests/params/lootboxes-by-id.common.params';
import { LootboxesBySlugCommonParams } from '../dto/requests/params/lootboxes-by-slug.common.params';
import { LootboxesHistoryCommonParams } from '../dto/requests/params/lootboxes-history.common.params';
import { FindLootboxesOpenHistoryUserQuery } from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesTopHistoryUserQuery } from '../dto/requests/query/find-lootboxes-top-history.public.query';
import { FindLootboxesUserQuery } from '../dto/requests/query/find-lootboxes.user.query';
import { LootboxFavoritePublicResponse } from '../dto/responses/lootbox-favorite.public.response';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';
import { LootboxesUserService } from '../services/lootboxes.user.service';

@ApiTags('Lootboxes [AS USER]')
@Controller('/user/lootboxes')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class LootboxesUserController {
  constructor(private readonly lootboxesUserService: LootboxesUserService) {}

  @ApiOperation({ summary: 'Find lootboxes' })
  @TransformResponse(PaginatedResponse(LootboxIdentityPublicResponse))
  @Get('/all')
  public async findManyLootboxes(
    @User() user: Express.User,
    @Query() query: FindLootboxesUserQuery,
  ): Promise<PaginatedResponseShape<LootboxIdentityPublicResponse>> {
    return await this.lootboxesUserService.findAllLootboxes(user.id, query);
  }

  @ApiOperation({ summary: 'Find one lootbox by ID' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-id/:lootboxId')
  public async findOneLootboxById(
    @User() user: Express.User,
    @Param() params: LootboxesByIdCommonParams,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesUserService.findOneLootboxById(user.id, params.lootboxId);
  }

  @ApiOperation({ summary: 'Find one lootbox by SLUG' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-slug/:lootboxSlug')
  public async findOneLootbox(
    @User() user: Express.User,
    @Param() params: LootboxesBySlugCommonParams,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesUserService.findOneLootboxBySlug(user.id, params.lootboxSlug);
  }

  @ApiOperation({ summary: 'Update lootbox favorite by ID' })
  @TransformResponse(LootboxFavoritePublicResponse)
  @Patch('/one/by-id/:lootboxId/favorite')
  public async updateLootboxFavoriteById(
    @User() user: Express.User,
    @Param() params: LootboxesByIdCommonParams,
    @Body() body: UpdateLootboxFavoriteBody,
  ): Promise<LootboxFavoritePublicResponse> {
    return await this.lootboxesUserService.updateLootboxFavorite(user.id, params.lootboxId, body);
  }

  @ApiOperation({ summary: 'Find open lootbox history' })
  @TransformResponse(PaginatedResponse(LootboxOpenHistoryUserResponse))
  @Get('/open-history/all')
  public async findManyLootboxesOpenHistory(
    @User() user: Express.User,
    @Query() query: FindLootboxesOpenHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    return await this.lootboxesUserService.findAllLootboxesHistory(user.id, query);
  }

  @ApiOperation({ summary: 'Find top lootbox history' })
  @TransformResponse(PaginatedResponse(LootboxOpenHistoryUserResponse))
  @Get('/top-history/all')
  public async findManyLootboxesTopHistory(
    @User() user: Express.User,
    @Query() query: FindLootboxesTopHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    return await this.lootboxesUserService.findTopLootboxesHistory(user.id, query);
  }

  @ApiOperation({ summary: 'Find one lootbox history' })
  @TransformResponse(LootboxOpenHistoryUserResponse)
  @Get('/open-history/one/:historyId')
  public async findOneLootboxesOpenHistory(
    @User() user: Express.User,
    @Param() params: LootboxesHistoryCommonParams,
  ): Promise<LootboxOpenHistoryUserResponse> {
    return await this.lootboxesUserService.findOneLootboxHistory(user.id, params.historyId);
  }

  @ApiOperation({ summary: 'Open lootbox' })
  @TransformResponse(LootboxOpenHistoryUserResponse)
  @Throttle({ default: { limit: 5, ttl: minutes(1) } })
  @Post('/:lootboxId/open')
  public async openLootbox(
    @User() user: Express.User,
    @Param() params: LootboxesByIdCommonParams,
  ): Promise<LootboxOpenHistoryUserResponse> {
    return await this.lootboxesUserService.openLootbox(user.id, params.lootboxId);
  }
}
