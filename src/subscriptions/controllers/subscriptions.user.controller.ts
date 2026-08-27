import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { UpdateSubscriptionUserBody } from '../dto/requests/body/update-subscription.user.body';
import { SubscriptionCommonParams } from '../dto/requests/params/subscription.common.params';
import { FindSubscriptionsUserQuery } from '../dto/requests/query/find-subscriptions.user.query';
import { SubscriptionStatisticCreatorResponse } from '../dto/responses/subscription-statistic.creator.response';
import { SubscriptionUserResponse } from '../dto/responses/subscription.user.response';
import { SubscriptionsUserService } from '../services/subscriptions.user.service';

@ApiTags('Subscriptions [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/subscriptions')
export class SubscriptionsUserController {
  constructor(private readonly subscriptionsUserService: SubscriptionsUserService) {}

  @ApiOperation({ summary: 'Find all subscriptions' })
  @TransformResponse(PaginatedResponse(SubscriptionUserResponse))
  @Get('/all')
  public async findSubscriptions(
    @User() user: Express.User,
    @Query() query: FindSubscriptionsUserQuery,
  ): Promise<PaginatedResponseShape<SubscriptionUserResponse>> {
    return await this.subscriptionsUserService.findSubscriptions(user.id, query);
  }

  @ApiOperation({ summary: 'Find subscription by ID' })
  @TransformResponse(SubscriptionUserResponse)
  @Get('/one/:subscriptionId')
  public async findSubscription(
    @User() user: Express.User,
    @Param() params: SubscriptionCommonParams,
  ): Promise<SubscriptionUserResponse> {
    return await this.subscriptionsUserService.findSubscription(user.id, params.subscriptionId);
  }

  @ApiOperation({ summary: 'Update subscription' })
  @TransformResponse(SubscriptionUserResponse)
  @Patch('/one/:subscriptionId')
  public async updateSubscription(
    @User() user: Express.User,
    @Param() params: SubscriptionCommonParams,
    @Body() body: UpdateSubscriptionUserBody,
  ): Promise<SubscriptionUserResponse> {
    return await this.subscriptionsUserService.updateSubscription(user.id, params.subscriptionId, body);
  }

  @ApiOperation({ summary: 'Find subscription statistic by ID' })
  @TransformResponse(SubscriptionStatisticCreatorResponse)
  @Get('/one/:subscriptionId/statistic')
  public async findSubscriptionStatistics(
    @User() user: Express.User,
    @Param() params: SubscriptionCommonParams,
  ): Promise<SubscriptionStatisticCreatorResponse> {
    return await this.subscriptionsUserService.findSubscriptionStatistics(user.id, params.subscriptionId);
  }
}
