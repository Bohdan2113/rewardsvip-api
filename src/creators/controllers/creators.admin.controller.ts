import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { CsvStringifyOptions } from '@app/common/shared/options/csv-stringify.options';
import { Body, Controller, Get, Header, HttpStatus, Param, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { Response } from 'express';
import { ImportCreatorsAdminBody } from 'src/creators/dto/requests/body/import-creators.admin.body';
import { CreatorsFauxService } from 'src/creators/services/creators.faux.service';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { PatchCreatorAdminBody } from '../dto/requests/body/patch-creator.admin.body';
import { CreatorsByIdCommonParams } from '../dto/requests/params/creators-by-id.common.params';
import { FindCreatorsAdminQuery } from '../dto/requests/query/find-creators.admin.query';
import { CreatorStatisticCreatorResponse } from '../dto/responses/creator-statistic.creator.response';
import { CreatorAdminResponse } from '../dto/responses/creator.admin.response';
import { CreatorsAdminService } from '../services/creators.admin.service';

@ApiTags('Creators [AS ADMIN]')
@Controller('/admin/creators')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CREATORS_MANAGEMENT])
export class CreatorsAdminController {
  constructor(
    private readonly usersAdminService: CreatorsAdminService,
    private readonly creatorsFauxService: CreatorsFauxService,
  ) {}

  @ApiOperation({ summary: 'Find creators' })
  @TransformResponse(PaginatedResponse(CreatorAdminResponse))
  @Get('/')
  public async findAllCreators(
    @Query() query: FindCreatorsAdminQuery,
  ): Promise<PaginatedResponseShape<CreatorAdminResponse>> {
    return await this.usersAdminService.findAllCreators(query);
  }

  @ApiOperation({ summary: 'Import creators from parsed CSV file' })
  @Throttle({ default: { limit: 5, ttl: minutes(1) } })
  @Post('/import/csv')
  public async importFauxUsers(@Body() body: ImportCreatorsAdminBody, @Res() response: Response): Promise<void> {
    await response.sendStatus(HttpStatus.OK);
    await this.creatorsFauxService.importFauxCreators(body);
  }

  @ApiOperation({ summary: 'Find all creators and export as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/export/csv')
  public async exportAllCreatorsAsCsv(@Query() query: FindCreatorsAdminQuery): Promise<string> {
    const response = await this.usersAdminService.findAllCreators(
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      username: record.username,
      description: record.settings!.siteDescription ?? '',
      avatarUrl: record.settings!.siteIconUrl ?? '',
      kickUrl: record.settings!.kickUrl ?? '',
      twitchUrl: record.settings!.twitchUrl ?? '',
      twitterUrl: record.settings!.twitterUrl ?? '',
      discordUrl: record.settings!.discordUrl ?? '',
      youtubeUrl: record.settings!.youtubeUrl ?? '',
      instagramUrl: record.settings!.instagramUrl ?? '',
      casinos: record.casinoConnections.flatMap((casino) => casino.provider.default).join(';'),
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @ApiOperation({ summary: 'Get creator by ID' })
  @TransformResponse(CreatorAdminResponse)
  @Get('/:creatorId')
  public async findOneCreator(@Param() params: CreatorsByIdCommonParams): Promise<CreatorAdminResponse> {
    return await this.usersAdminService.findOneCreator(params.creatorId);
  }

  @ApiOperation({ summary: 'Find creator statistic' })
  @TransformResponse(CreatorStatisticCreatorResponse)
  @Get('/:creatorId/statistic')
  public async findCreatorStatistics(
    @Param() params: CreatorsByIdCommonParams,
  ): Promise<CreatorStatisticCreatorResponse> {
    return await this.usersAdminService.findCreatorStatistic(params.creatorId);
  }

  @ApiOperation({ summary: 'Patch creator' })
  @TransformResponse(CreatorAdminResponse)
  @Patch('/:creatorId')
  public async patchCreator(
    @Param() params: CreatorsByIdCommonParams,
    @Body() body: PatchCreatorAdminBody,
  ): Promise<CreatorAdminResponse> {
    return await this.usersAdminService.updateCreator(params.creatorId, body);
  }
}
