import { Body, Controller, Delete, Get, Header, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { PaginatedQuery } from '../../../libs/common/src/shared/dto/requests/query/paginated.query';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CsvStringifyOptions } from '../../../libs/common/src/shared/options/csv-stringify.options';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateLeaderboardCreatorBody } from '../dto/requests/body/create-leaderboard.creator.body';
import { ExcludeLeaderboardUserCreatorBody } from '../dto/requests/body/exclude-leaderboards-user.creator.body';
import { UpdateLeaderboardRecordCreatorBody } from '../dto/requests/body/update-leaderboard-record.creator.body';
import { UpdateLeaderboardCreatorBody } from '../dto/requests/body/update-leaderboard.creator.body';
import { LeaderboardRecordCommonParams } from '../dto/requests/params/leaderboard-record.common.params';
import { LeaderboardCommonParams } from '../dto/requests/params/leaderboard.common.params';
import { FindLeaderboardsExcludesCreatorQuery } from '../dto/requests/query/find-leaderboards-excludes.creator.query';
import { FindLeaderboardsRecordsCreatorQuery } from '../dto/requests/query/find-leaderboards-records.creator.query';
import { FindLeaderboardsTopsCreatorQuery } from '../dto/requests/query/find-leaderboards-tops.creator.query';
import { LeaderboardExcludeCreatorResponse } from '../dto/responses/leaderboard-exclude.creator.response';
import { LeaderboardRecordCreatorResponse } from '../dto/responses/leaderboard-record.creator.response';
import { LeaderboardTopPlayerPublicResponse } from '../dto/responses/leaderboard-top-player.public.response';
import { LeaderboardPublicResponse } from '../dto/responses/leaderboard.public.response';
import { LeaderboardsCreatorService } from '../services/leaderboards.creator.service';

@ApiTags('Leaderboards [AS CREATOR]')
@Controller('/creator/leaderboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.LEADERBOARDS_MANAGEMENT])
export class LeaderboardsCreatorController {
  constructor(private readonly leaderboardsCreatorService: LeaderboardsCreatorService) {}

  @Post('/one')
  @ApiOperation({ summary: 'Create leaderboard' })
  @TransformResponse(LeaderboardPublicResponse)
  public async createLeaderboard(
    @User() user: Express.User,
    @Body() body: CreateLeaderboardCreatorBody,
  ): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsCreatorService.createLeaderboard(user.id, body);
  }

  @Patch('/:leaderboardId')
  @ApiOperation({ summary: 'Update leaderboard by ID' })
  @TransformResponse(LeaderboardPublicResponse)
  public async updateLeaderboard(
    @User() user: Express.User,
    @Param() params: LeaderboardCommonParams,
    @Body() body: UpdateLeaderboardCreatorBody,
  ): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsCreatorService.updateLeaderboard(user.id, params.leaderboardId, body);
  }

  @Delete('/:leaderboardId')
  @ApiOperation({ summary: 'Delete leaderboard by ID' })
  @TransformResponse(LeaderboardPublicResponse)
  public async deleteLeaderboard(
    @User() user: Express.User,
    @Param() params: LeaderboardCommonParams,
  ): Promise<LeaderboardPublicResponse> {
    return await this.leaderboardsCreatorService.deleteLeaderboard(user.id, params.leaderboardId);
  }

  @Get('/:leaderboardId/records/all')
  @ApiOperation({ summary: 'Get all leaderboard records (creator view)', deprecated: true })
  @TransformResponse(PaginatedResponse(LeaderboardRecordCreatorResponse))
  public async findOneLeaderboardRecords(
    @User() user: Express.User,
    @Param() params: LeaderboardCommonParams,
    @Query() query: FindLeaderboardsRecordsCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordCreatorResponse>> {
    return await this.leaderboardsCreatorService.findLeaderboardRecords(
      user.id,
      Object.assign<typeof query, Pick<typeof query, 'leaderboardIds'>>(query, {
        leaderboardIds: [params.leaderboardId],
      }),
    );
  }

  @Get('/records/all')
  @ApiOperation({ summary: 'Get all leaderboard records (creator view)' })
  @TransformResponse(PaginatedResponse(LeaderboardRecordCreatorResponse))
  public async findLeaderboardRecords(
    @User() user: Express.User,
    @Query() query: FindLeaderboardsRecordsCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordCreatorResponse>> {
    return await this.leaderboardsCreatorService.findLeaderboardRecords(user.id, query);
  }

  @ApiOperation({ summary: 'Export leaderboard records as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/records/all/export/csv')
  public async exportLeaderboardRecordsAsCsv(
    @User() user: Express.User,
    @Query() query: FindLeaderboardsRecordsCreatorQuery,
  ): Promise<string> {
    const response = await this.leaderboardsCreatorService.findLeaderboardRecords(
      user.id,
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      created_at: record.createdAt,
      updated_at: record.updatedAt,
      order: record.order,
      cash: record.prize.cash,
      points: record.prize.points,
      status_payment: record.statusPayment,
      wagered: record.wagered,
      casino_username: record.casinoUsername,
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @Get('/:leaderboardId/records/one/:leaderboardOrder')
  @ApiOperation({ summary: 'Get one leaderboard record by order (creator view)' })
  @TransformResponse(LeaderboardRecordCreatorResponse)
  public async findLeaderboardRecordByOrder(
    @User() user: Express.User,
    @Param() params: LeaderboardRecordCommonParams,
  ): Promise<LeaderboardRecordCreatorResponse> {
    return await this.leaderboardsCreatorService.findLeaderboardRecordByOrder(user.id, params);
  }

  @Patch('/:leaderboardId/records/one/:leaderboardOrder')
  @ApiOperation({ summary: 'Update one leaderboard record by order (creator view)' })
  @TransformResponse(LeaderboardRecordCreatorResponse)
  public async updateLeaderboardRecordByOrder(
    @User() user: Express.User,
    @Param() params: LeaderboardRecordCommonParams,
    @Body() body: UpdateLeaderboardRecordCreatorBody,
  ): Promise<LeaderboardRecordCreatorResponse> {
    return await this.leaderboardsCreatorService.updateLeaderboardRecordByOrder(user.id, params, body);
  }

  @Get('/top')
  @ApiOperation({ summary: 'Get top players across all leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardTopPlayerPublicResponse))
  public async findProviderTopPlayers(
    @User() user: Express.User,
    @Query() query: FindLeaderboardsTopsCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardTopPlayerPublicResponse>> {
    return this.leaderboardsCreatorService.findProviderTopPlayers(user.id, query);
  }

  @Get('/excludes')
  @ApiOperation({ summary: 'Get excluded players across leaderboards' })
  @TransformResponse(PaginatedResponse(LeaderboardExcludeCreatorResponse))
  public async findExcludesUsers(
    @User() user: Express.User,
    @Query() query: FindLeaderboardsExcludesCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardExcludeCreatorResponse>> {
    return this.leaderboardsCreatorService.findExcludesUsers(user.id, query);
  }

  @Post('/excludes/exclude')
  @ApiOperation({ summary: 'Exclude user across leaderboards' })
  @TransformResponse(LeaderboardExcludeCreatorResponse)
  public async excludeUser(
    @User() user: Express.User,
    @Body() body: ExcludeLeaderboardUserCreatorBody,
  ): Promise<LeaderboardExcludeCreatorResponse> {
    return this.leaderboardsCreatorService.excludeUser(user.id, body);
  }

  @Post('/excludes/unexclude')
  @ApiOperation({ summary: 'Unxclude user across leaderboards' })
  @TransformResponse(LeaderboardExcludeCreatorResponse)
  public async unexcludeUser(
    @User() user: Express.User,
    @Body() body: ExcludeLeaderboardUserCreatorBody,
  ): Promise<LeaderboardExcludeCreatorResponse> {
    return this.leaderboardsCreatorService.unexcludeUser(user.id, body);
  }
}
