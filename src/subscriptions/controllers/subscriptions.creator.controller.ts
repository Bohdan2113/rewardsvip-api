import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { SubscriptionCommonParams } from '../dto/requests/params/subscription.common.params';
import { FindSubscriptionsCreatorQuery } from '../dto/requests/query/find-subscriptions.creator.query';
import { SubscriptionStatisticCreatorResponse } from '../dto/responses/subscription-statistic.creator.response';
import { SubscriptionCreatorResponse } from '../dto/responses/subscription.creator.response';
import { SubscriptionsCreatorService } from '../services/subscriptions.creator.service';

@ApiTags('Subscriptions [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.USERS_MANAGEMENT])
@Controller('/creator/subscriptions')
export class SubscriptionsCreatorController {
  constructor(private readonly subscriptionsCreatorService: SubscriptionsCreatorService) {}

  @ApiOperation({ summary: 'Find all subscriptions' })
  @TransformResponse(PaginatedResponse(SubscriptionCreatorResponse))
  @Get('/all')
  public async findSubscriptions(
    @User() user: Express.User,
    @Query() query: FindSubscriptionsCreatorQuery,
  ): Promise<PaginatedResponseShape<SubscriptionCreatorResponse>> {
    return await this.subscriptionsCreatorService.findSubscriptions(user.id, query);
  }

  @ApiOperation({ summary: 'Find subscription by ID' })
  @TransformResponse(SubscriptionCreatorResponse)
  @Get('/one/:subscriptionId')
  public async findSubscription(
    @User() user: Express.User,
    @Param() params: SubscriptionCommonParams,
  ): Promise<SubscriptionCreatorResponse> {
    return await this.subscriptionsCreatorService.findSubscription(user.id, params.subscriptionId);
  }

  @ApiOperation({ summary: 'Find subscription statistic by ID' })
  @TransformResponse(SubscriptionStatisticCreatorResponse)
  @Get('/one/:subscriptionId/statistic')
  public async findSubscriptionStatistics(
    @User() user: Express.User,
    @Param() params: SubscriptionCommonParams,
  ): Promise<SubscriptionStatisticCreatorResponse> {
    return await this.subscriptionsCreatorService.findSubscriptionStatistics(user.id, params.subscriptionId);
  }
}
