import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { CsvStringifyOptions } from '../../../libs/common/src/shared/options/csv-stringify.options';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { FindChartsAdminQuery } from '../dto/requests/query/find-charts.admin.query';
import { FindStatisticsAdminQuery } from '../dto/requests/query/find-statistics.admin.query';
import { DashboardChartCreatorResponse } from '../dto/responses/dashboard-chart.creator.response';
import { DashboardStatisticAdminResponse } from '../dto/responses/dashboard-statistic.admin.response';
import { DashboardsAdminService } from '../services/dashboards.admin.service';

@ApiTags('Dashboards [AS ADMIN]')
@Controller('/admin/dashboards')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.DASHBOARDS_MANAGEMENT])
export class DashboardsAdminController {
  constructor(private readonly dashboardsAdminService: DashboardsAdminService) {}

  @ApiOperation({ summary: 'Find all statistics' })
  @TransformResponse(DashboardStatisticAdminResponse, false)
  @Get('/statistics')
  public async findAllStatistics(@Query() query: FindStatisticsAdminQuery): Promise<DashboardStatisticAdminResponse> {
    return await this.dashboardsAdminService.findAllStatistics(query);
  }

  @ApiOperation({ summary: 'Find all charts' })
  @TransformResponse(DashboardChartCreatorResponse, true)
  @Get('/charts')
  public async findAllCharts(@Query() query: FindChartsAdminQuery): Promise<DashboardChartCreatorResponse[]> {
    return await this.dashboardsAdminService.findAllCharts(query);
  }

  @ApiOperation({ summary: 'Export all charts as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/charts/export/csv')
  public async exportAllChartsAsCsv(@Query() query: FindChartsAdminQuery): Promise<string> {
    const response = await this.dashboardsAdminService.findAllCharts(query);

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
