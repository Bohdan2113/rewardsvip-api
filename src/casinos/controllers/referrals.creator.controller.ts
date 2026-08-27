import { CsvStringifyOptions } from '@app/common/shared/options/csv-stringify.options';
import { Body, Controller, Get, Header, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { UpdateReferralsCreatorBody } from 'src/casinos/dto/requests/body/common/update-referrals.creator.body';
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
import { AuthGuard } from '../../auth/guards/auth.guard';
import { UpdateReferralCreatorBody } from '../dto/requests/body/common/update-referral.creator.body';
import { ConnectionCreatorParams } from '../dto/requests/params/connection.creator.params';
import { FindReferralsCreatorQuery } from '../dto/requests/query/find-referrals.creator.query';
import { SubscriptionReferralCreatorResponse } from '../dto/responses/subscription-referral.creator.response';
import { CasinosReferralsCreatorService } from '../services/common/referrals.creator.service';

@ApiTags('Casinos Referrals [AS CREATOR]')
@Controller('/creator/casinos/referrals')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.REFERRALS_MANAGEMENT])
export class CasinosReferralsCreatorController {
  constructor(private readonly casinosCreatorService: CasinosReferralsCreatorService) {}

  @ApiOperation({ summary: 'Find all referrals' })
  @TransformResponse(PaginatedResponse(SubscriptionReferralCreatorResponse))
  @Get('/all')
  public async findAllReferrals(
    @User() user: Express.User,
    @Query() query: FindReferralsCreatorQuery,
  ): Promise<PaginatedResponseShape<SubscriptionReferralCreatorResponse>> {
    return await this.casinosCreatorService.findAllReferrals(user.id, query);
  }

  @ApiOperation({ summary: 'Export referrals as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/all/export/csv')
  public async exportReferralsAsCsv(
    @User() user: Express.User,
    @Query() query: FindReferralsCreatorQuery,
  ): Promise<string> {
    const response = await this.casinosCreatorService.findAllReferrals(
      user.id,
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      created_at: record.createdAt,
      updated_at: record.updatedAt,
      status: record.status,
      provider: record.provider,
      casino_username: record.casinoUsername,
      platform_id: record.subscription.subscriber.id,
      platform_username: record.subscription.subscriber.username,
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @ApiOperation({ summary: 'Find one referral by ID' })
  @TransformResponse(SubscriptionReferralCreatorResponse)
  @Get('/one/:connectionId')
  public async findOneReferral(
    @User() user: Express.User,
    @Param() params: ConnectionCreatorParams,
  ): Promise<SubscriptionReferralCreatorResponse> {
    return await this.casinosCreatorService.findOneReferral(user.id, params.connectionId);
  }

  @ApiOperation({ summary: 'Update one referral' })
  @TransformResponse(SubscriptionReferralCreatorResponse)
  @Patch('/one/:connectionId')
  public async updateReferral(
    @User() user: Express.User,
    @Param() params: ConnectionCreatorParams,
    @Body() body: UpdateReferralCreatorBody,
  ): Promise<SubscriptionReferralCreatorResponse> {
    return await this.casinosCreatorService.updateOneReferral(user.id, params.connectionId, body);
  }

  @ApiOperation({ summary: 'Update many referrals' })
  @Patch('/many')
  public async updateReferrals(@User() user: Express.User, @Body() body: UpdateReferralsCreatorBody): Promise<void> {
    return await this.casinosCreatorService.updateManyReferrals(user.id, body);
  }
}
