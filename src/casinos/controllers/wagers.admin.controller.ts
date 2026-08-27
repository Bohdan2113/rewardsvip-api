import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { Body, Controller, Get, Header, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { PaginatedQuery } from '../../../libs/common/src/shared/dto/requests/query/paginated.query';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CsvStringifyOptions } from '../../../libs/common/src/shared/options/csv-stringify.options';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { PushWagersAdminBody } from '../dto/requests/body/common/push-wagers.admin.body';
import { FindGroupedWagersAdminQuery } from '../dto/requests/query/find-grouped-wagers.admin.query';
import { FindWagersAdminQuery } from '../dto/requests/query/find-wagers.admin.query';
import { CasinoGroupedWagerCreatorResponse } from '../dto/responses/casino-grouped-wager.creator.response';
import { CasinoWagerCreatorResponse } from '../dto/responses/casino-wager.creator.response';
import { CasinosWagersAdminService } from '../services/common/wagers.admin.service';

@ApiTags('Casinos Wagers [AS ADMIN]')
@Controller('/admin/casinos/wagers')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.WAGERS_MANAGEMENT])
export class CasinosWagersAdminController {
  constructor(private readonly casinosWagersAdminService: CasinosWagersAdminService) {}

  @ApiOperation({ summary: 'Find all creator wagers' })
  @TransformResponse(PaginatedResponse(CasinoWagerCreatorResponse))
  @Get('/all')
  public async findAllWagers(
    @Query() query: FindWagersAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoWagerCreatorResponse>> {
    return await this.casinosWagersAdminService.findAllWagers(query);
  }

  @ApiOperation({ summary: 'Export all wagers as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/all/export/csv')
  public async exportAllWagersAsCsv(@Query() query: FindWagersAdminQuery): Promise<string> {
    const response = await this.casinosWagersAdminService.findAllWagers(
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      created_at: record.createdAt,
      updated_at: record.updatedAt,
      provider: record.provider,
      wagered: record.wagered,
      casino_username: record.casinoUsername,
      platform_username: record.referral?.user?.username,
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @ApiOperation({ summary: 'Find all grouped wagers' })
  @TransformResponse(PaginatedResponse(CasinoGroupedWagerCreatorResponse))
  @Get('/all/grouped')
  public async findAllWagersGrouped(
    @Query() query: FindGroupedWagersAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoGroupedWagerCreatorResponse>> {
    return await this.casinosWagersAdminService.findAllWagersGrouped(query);
  }

  @ApiOperation({ summary: 'Export all grouped wagers as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/all/grouped/export/csv')
  public async exportAllWagersGroupedAsCsv(@Query() query: FindGroupedWagersAdminQuery): Promise<string> {
    const response = await this.casinosWagersAdminService.findAllWagersGrouped(
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      created_at: record.createdAt,
      updated_at: record.updatedAt,
      provider: record.provider.name,
      wagered: record.wagered,
      casino_username: record.casinoUsername,
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @ApiOperation({ summary: 'Push wagers', description: 'Push wagers for casino users' })
  @Post('/many')
  public async pushWagers(@Body() body: PushWagersAdminBody) {
    await this.casinosWagersAdminService.pushWagers(body);
  }
}
