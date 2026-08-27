import { Body, Controller, Get, Header, Post, Query, UseGuards } from '@nestjs/common';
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
import { PushWagersCreatorBody } from '../dto/requests/body/common/push-wagers.creator.body';
import { FindGroupedWagersCreatorQuery } from '../dto/requests/query/find-grouped-wagers.creator.query';
import { FindWagersCreatorQuery } from '../dto/requests/query/find-wagers.creator.query';
import { CasinoGroupedWagerCreatorResponse } from '../dto/responses/casino-grouped-wager.creator.response';
import { CasinoWagerCreatorResponse } from '../dto/responses/casino-wager.creator.response';
import { CasinosWagersCreatorService } from '../services/common/wagers.creator.service';

@ApiTags('Casinos Wagers [AS CREATOR]')
@Controller('/creator/casinos/wagers')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.WAGERS_MANAGEMENT])
export class CasinosWagersCreatorController {
  constructor(private readonly casinosWagersCreatorService: CasinosWagersCreatorService) {}

  @ApiOperation({ summary: 'Find all wagers' })
  @TransformResponse(PaginatedResponse(CasinoWagerCreatorResponse))
  @Get('/all')
  public async findAllWagers(
    @User() user: Express.User,
    @Query() query: FindWagersCreatorQuery,
  ): Promise<PaginatedResponseShape<CasinoWagerCreatorResponse>> {
    return await this.casinosWagersCreatorService.findAllWagers(user.id, query);
  }

  @ApiOperation({ summary: 'Export all wagers as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/all/export/csv')
  public async exportAllWagersAsCsv(
    @User() user: Express.User,
    @Query() query: FindWagersCreatorQuery,
  ): Promise<string> {
    const response = await this.casinosWagersCreatorService.findAllWagers(
      user.id,
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      created_at: record.createdAt,
      updated_at: record.updatedAt,
      provider: record.provider.name,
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
    @User() user: Express.User,
    @Query() query: FindGroupedWagersCreatorQuery,
  ): Promise<PaginatedResponseShape<CasinoGroupedWagerCreatorResponse>> {
    return await this.casinosWagersCreatorService.findAllWagersGrouped(user.id, query);
  }

  @ApiOperation({ summary: 'Export all grouped wagers as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/all/grouped/export/csv')
  public async exportAllWagersGroupedAsCsv(
    @User() user: Express.User,
    @Query() query: FindGroupedWagersCreatorQuery,
  ): Promise<string> {
    const response = await this.casinosWagersCreatorService.findAllWagersGrouped(
      user.id,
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
  public async pushWagers(@User() user: Express.User, @Body() body: PushWagersCreatorBody) {
    await this.casinosWagersCreatorService.pushWagers(user.id, body);
  }
}
