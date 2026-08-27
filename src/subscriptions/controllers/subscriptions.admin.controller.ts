import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { SubscriptionCommonParams } from '../dto/requests/params/subscription.common.params';
import { FindSubscriptionsAdminQuery } from '../dto/requests/query/find-subscriptions.admin.query';
import { SubscriptionStatisticCreatorResponse } from '../dto/responses/subscription-statistic.creator.response';
import { SubscriptionAdminResponse } from '../dto/responses/subscription.admin.response';
import { SubscriptionsAdminService } from '../services/subscriptions.admin.service';

@ApiTags('Subscriptions [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CREATORS_MANAGEMENT])
@Controller('/admin/subscriptions')
export class SubscriptionsAdminController {
  constructor(private readonly subscriptionsAdminService: SubscriptionsAdminService) {}

  @ApiOperation({ summary: 'Find all subscriptions' })
  @TransformResponse(PaginatedResponse(SubscriptionAdminResponse))
  @Get('/all')
  public async findSubscriptions(
    @Query() query: FindSubscriptionsAdminQuery,
  ): Promise<PaginatedResponseShape<SubscriptionAdminResponse>> {
    return await this.subscriptionsAdminService.findSubscriptions(query);
  }

  @ApiOperation({ summary: 'Find subscription by ID' })
  @TransformResponse(SubscriptionAdminResponse)
  @Get('/one/:subscriptionId')
  public async findSubscription(@Param() params: SubscriptionCommonParams): Promise<SubscriptionAdminResponse> {
    return await this.subscriptionsAdminService.findSubscription(params.subscriptionId);
  }

  @ApiOperation({ summary: 'Find subscription statistic by ID' })
  @TransformResponse(SubscriptionStatisticCreatorResponse)
  @Get('/one/:subscriptionId/statistic')
  public async findSubscriptionStatistics(
    @Param() params: SubscriptionCommonParams,
  ): Promise<SubscriptionStatisticCreatorResponse> {
    return await this.subscriptionsAdminService.findSubscriptionStatistics(params.subscriptionId);
  }
}
