import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { CsvStringifyOptions } from '../../../libs/common/src/shared/options/csv-stringify.options';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { FindChartsCreatorQuery } from '../dto/requests/query/find-charts.creator.query';
import { FindStatisticsCreatorQuery } from '../dto/requests/query/find-statistics.creator.query';
import { DashboardChartCreatorResponse } from '../dto/responses/dashboard-chart.creator.response';
import { DashboardStatisticCreatorResponse } from '../dto/responses/dashboard-statistic.creator.response';
import { DashboardsCreatorService } from '../services/dashboards.creator.service';

@ApiTags('Dashboards [AS CREATOR]')
@Controller('/creator/dashboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.DASHBOARDS_MANAGEMENT])
export class DashboardsCreatorController {
  constructor(private readonly dashboardsCreatorService: DashboardsCreatorService) {}

  @ApiOperation({ summary: 'Find all statistics' })
  @TransformResponse(DashboardStatisticCreatorResponse, false)
  @Get('/statistics')
  public async findAllStatistics(
    @User() user: Express.User,
    @Query() query: FindStatisticsCreatorQuery,
  ): Promise<DashboardStatisticCreatorResponse> {
    return await this.dashboardsCreatorService.findAllStatistics(user.id, query);
  }

  @ApiOperation({ summary: 'Find all charts' })
  @TransformResponse(DashboardChartCreatorResponse, true)
  @Get('/charts')
  public async findAllCharts(
    @User() user: Express.User,
    @Query() query: FindChartsCreatorQuery,
  ): Promise<DashboardChartCreatorResponse[]> {
    return await this.dashboardsCreatorService.findAllCharts(user.id, query);
  }

  @ApiOperation({ summary: 'Export all charts as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/charts/export/csv')
  public async exportAllChartsAsCsv(
    @User() user: Express.User,
    @Query() query: FindChartsCreatorQuery,
  ): Promise<string> {
    const response = await this.dashboardsCreatorService.findAllCharts(user.id, query);

    const data = response.map((record) => ({
      start: record.start,
      end: record.end,

      users_count: record.usersCount,
      wagered_count: record.wageredCount,
      wagered_total: record.wageredTotal,
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }
}
